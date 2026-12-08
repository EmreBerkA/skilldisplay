// LAST LIGHT — opening shot. Buffer A: linear HDR light, one Schwarzschild black hole with a thin,
// lacy accretion disk, traced along exact null orbits (relativity: nullOrbitStep). Lengths in
// Schwarzschild radii. Adapted from the skill's templates/lensed-disk.glsl: the disk is no longer
// opaque at its first crossing (light is composited through every crossing), the camera flies a
// timed path, and each pixel takes four rotated-grid rays.
// Channels: none. Output: linear HDR (Image pass blooms, grades and tonemaps it).

#define DEBUG_MODE 0 // 0 final, 3 crossings (copper first image, blue higher-order, black capture), 5 disk opacity, 6 frequency shift (red g>1, blue g<1)

// ---- art controls -------------------------------------------------------------------------------
const float DISK_INNER   = 3.0;     // innermost stable orbit (3 rs)
const float DISK_OUTER   = 15.0;    // soft outer edge
const float PEAK_KELVIN  = 4900.0;  // emitted temperature at the hottest radius (~4.1 rs)
const float BEAMING      = 3.0;     // Doppler exponent: 4 is bolometric, lower keeps the far side alive
const float DISK_GAIN    = 0.9;     // disk brightness before exposure
const float SPIN_RATE    = 0.55;    // Keplerian angular speed scale (radians a second at 3 rs)
const float WIND_UP      = 26.0;    // seconds of differential rotation already wound into the gas
const float STAR_DENSITY = 0.975;   // higher = fewer stars
const float ANGLE_STEP   = 0.045;   // RK4 step in orbital angle
const int   MAX_STEPS    = 240;

// ---- the shot: one pure function of time ---------------------------------------------------------
float ease(float a, float b, float t) { float x = saturate((t - a) / (b - a)); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }

struct Shot { float radius; float incline; float roll; vec2 offset; float focal; };

Shot shotAt(float t) {
    Shot s;
    float push = ease(-2.2, 9.0, t);         // the long dolly, already moving on the first frame, settling into the hold
    float rise = ease(1.2, 9.2, t);          // camera climbs over the disk plane
    float land = ease(5.6, 9.8, t);          // framing settles off-centre for the title
    s.radius  = 1.0 / mix(1.0 / 80.0, 1.0 / 27.6, push) - 1.2 * ease(8.0, 11.0, t); // eased in apparent size
    s.incline = mix(0.022, 0.155, rise);
    s.roll    = mix(0.13, 0.045, rise);
    s.offset  = mix(vec2(0.0, 0.03), vec2(-0.62, 0.19), land);
    s.focal   = 3.0;
    return s;
}

// ---- disk material --------------------------------------------------------------------------------
// Novikov–Thorne-like radial profile: flux ~ r^-3 (1 - sqrt(r_in / r)), temperature ~ flux^(1/4).
float diskFlux(float r) { return max(0.0, pow(r, -3.0) * (1.0 - sqrt(DISK_INNER / r))); }

// Returns emitted light (rgb) and opacity (a) for gas at disk point p seen with frequency shift g.
vec4 diskSample(vec3 p, float g, float t) {
    float r = length(p);
    float omega = SPIN_RATE / pow(r / DISK_INNER, 1.5);
    float a = atan(p.z, p.x) - omega * (t + WIND_UP);
    vec2 ring = vec2(cos(a), sin(a));
    // Fine radial banding (frequency in r) with slow azimuthal clumping, domain-warped once.
    vec3 q = vec3(r * 2.3, 1.6 * ring);
    float warp = fbm(q * vec3(0.35, 1.0, 1.0) + 4.0, 3, 2.03, 0.5);
    float lanes = fbm(vec3(r * 5.5 + 2.2 * warp, 2.4 * ring), 5, 2.05, 0.55);
    float clumps = fbm(vec3(r * 0.9, 3.1 * ring) + 11.0, 3, 2.01, 0.5);
    float density = saturate(0.55 + 0.75 * lanes + 0.35 * clumps);
    float edge = smoothstep(DISK_INNER, DISK_INNER + 0.45, r) * (1.0 - smoothstep(DISK_OUTER - 6.5, DISK_OUTER, r));
    float alpha = edge * saturate(0.62 + 0.8 * density) * mix(1.0, 0.45, smoothstep(9.0, DISK_OUTER, r));
    float tEm = PEAK_KELVIN * pow(diskFlux(r) / diskFlux(4.083), 0.25);
    float tObs = clamp(tEm * g, 1000.0, 15000.0);
    vec3 light = blackbody(tObs) * DISK_GAIN * pow(g, BEAMING) * (0.25 + 1.6 * density)
               * pow(diskFlux(r) / diskFlux(4.083), 0.62);
    return vec4(light * alpha, alpha);
}

// ---- sky (seen through the lens) ------------------------------------------------------------------
// The sky is at infinity, so stars move only when the camera turns or the lens changes. Each pixel
// knows how its four rays map onto the sky (the lens Jacobian J, in radians per pixel), and every star
// is drawn as the camera's own point-spread function carried back through J: an anisotropic Gaussian
// with the star's whole flux. Far from the hole that is a steady 0.6 px point; near it the same star
// stretches into a thin arc and brightens with the magnification, as a real lens would show it.
const float STAR_PSF     = 0.62;    // camera point-spread, sigma in pixels
const float STAR_FLUX    = 0.36;    // flux of the faintest catalogue star (linear HDR x pixels^2)
const float STAR_RANGE   = 300.0;   // brightest / faintest
const float MAX_MAGNIFY  = 3.0;     // brightest a lensed star image may get (a star crossing the ring flares, but never pops)
const float STAR_MARGIN  = 0.03;    // keeps stars off the cube-face seams (in cells)

// A cube map with an equal-angle warp gives near-uniform cells and no pole; each layer turns the cube
// differently so face seams and grids never line up.
mat3 layerFrame(int k) {
    vec3 a = normalize(k == 0 ? vec3(0.31, 0.87, -0.39) : k == 1 ? vec3(-0.72, 0.18, 0.67) : vec3(0.12, -0.53, 0.84));
    vec3 b = normalize(cross(a, k == 1 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    return mat3(b, cross(a, b), a);
}

// Adds the stars of one layer near direction d: the 3 x 3 cells around it, so a kernel is never cut.
// P is the 2x2 inverse covariance in the tangent basis (e1, e2) at d; norm turns flux into radiance.
vec3 starLayer(vec3 d, vec3 e1, vec3 e2, mat2 P, float norm, int k, float cells, float occupancy) {
    mat3 F = layerFrame(k);
    vec3 q = d * F;                                   // direction in the layer's frame
    vec3 aq = abs(q);
    int axis = aq.x > aq.y ? (aq.x > aq.z ? 0 : 2) : (aq.y > aq.z ? 1 : 2);
    float major = q[axis];
    vec2 fc = axis == 0 ? q.yz : axis == 1 ? q.zx : q.xy;
    vec2 w = atan(fc / abs(major)) * (4.0 / PI);      // equal-angle face coordinates in [-1, 1]
    vec2 base = floor((w * 0.5 + 0.5) * cells);
    float face = float(axis) * 2.0 + (major > 0.0 ? 1.0 : 0.0);
    vec3 col = vec3(0.0);
    for (int j = 0; j < 9; j++) {
        vec2 cell = base + vec2(float(j % 3) - 1.0, float(j / 3) - 1.0);
        if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= cells || cell.y >= cells) continue;
        vec3 h = hash33(vec3(cell, face + 8.0 * float(k)));
        if (h.z > occupancy) continue;
        vec3 h2 = hash33(vec3(cell + 517.0, face + 8.0 * float(k) + 61.0));
        vec2 sg = cell + mix(vec2(STAR_MARGIN), vec2(1.0 - STAR_MARGIN), h.xy);
        vec2 sf = tan((sg / cells * 2.0 - 1.0) * (PI / 4.0));
        vec3 sq = axis == 0 ? vec3(sign(major), sf.x, sf.y) : axis == 1 ? vec3(sf.y, sign(major), sf.x) : vec3(sf.x, sf.y, sign(major));
        vec3 off = F * normalize(sq) - d;             // star direction minus view direction
        vec2 o = vec2(dot(off, e1), dot(off, e2));
        float m = dot(o, P * o);
        if (!(m >= 0.0 && m < 25.0)) continue;
        // Power-law counts, N(>F) ~ F^-1.5 (stars spread evenly through space): many faint, very few bright.
        float flux = STAR_FLUX * min(pow(max(h2.x, 1e-4), -1.0 / 1.5), STAR_RANGE);
        // Colour temperature: mostly warm to cool white, a few hot blue-white; desaturated as the eye sees them.
        float kelvin = h2.y < 0.12 ? mix(9000.0, 15000.0, h2.z) : mix(3300.0, 7600.0, h2.z * h2.z);
        vec3 tint = blackbody(kelvin);
        tint = mix(vec3(1.0), tint / luminance(tint), 0.55);
        col += tint * flux * norm * exp(-0.5 * m);
    }
    return col;
}

vec3 sky(vec3 dir, vec3 e1, vec3 e2, mat2 P, float norm) {
    vec3 col = vec3(0.0016, 0.0015, 0.0014);
    // A faint warm dust band tilted across the sky.
    float band = exp(-14.0 * pow(dot(dir, normalize(vec3(0.25, 0.92, -0.3))), 2.0));
    float dust = 0.5 + 0.5 * fbm(dir * 3.0, 5, 2.02, 0.52);
    col += vec3(0.020, 0.0145, 0.010) * band * dust * dust;
    col += starLayer(dir, e1, e2, P, norm, 0, 34.0, 0.55);
    col += starLayer(dir, e1, e2, P, norm, 1, 52.0, 0.55);
    col += starLayer(dir, e1, e2, P, norm, 2, 78.0, 0.60);
    return col;
}

// ---- one ray --------------------------------------------------------------------------------------
vec3 traceRay(vec2 uv, Shot s, float t, out float transmitOut, out vec3 skyDir) {
    transmitOut = 0.0;
    skyDir = vec3(0.0);
    vec3 radial = vec3(0.0, sin(s.incline), cos(s.incline));
    vec3 ro = s.radius * radial;
    vec3 rd = cameraRay(cameraMatrix(ro, vec3(0.0), 0.0), rot2(s.roll) * (uv + s.offset), s.focal);
    vec3 side = rd - dot(rd, radial) * radial;
    float sine = length(side);
    side /= max(sine, 1e-8);
    float u0 = 1.0 / s.radius;
    vec2 orbit = vec2(u0, -dot(rd, radial) * u0 * sqrt(1.0 - u0) / max(sine, 1e-8));
    float crossing = mod(atan(-radial.y, side.y), PI);

    vec3 col = vec3(0.0);
    float transmit = 1.0;
    int hits = 0;
    for (int i = 0; i < MAX_STEPS; ++i) {
        float phi = float(i) * ANGLE_STEP;
        vec2 next = nullOrbitStep(orbit, ANGLE_STEP);
        // A ray can cross the disk plane more than once inside one step only near the photon sphere; take them in order.
        for (int c = 0; c < 2; c++) {
            if (phi + ANGLE_STEP < crossing) break;
            vec2 atDisk = nullOrbitStep(orbit, clamp(crossing - phi, 0.0, ANGLE_STEP));
            if (atDisk.x > 1.0 / DISK_OUTER && atDisk.x < 1.0 / DISK_INNER) {
                vec3 er = cos(crossing) * radial + sin(crossing) * side;
                vec3 ep = -sin(crossing) * radial + cos(crossing) * side;
                vec3 view = normalize(atDisk.y * er - atDisk.x * sqrt(1.0 - atDisk.x) * ep);
                vec3 p = er / atDisk.x;
                float r = length(p);
                float speed = inversesqrt(2.0 * (r - 1.0));
                vec3 tangent = vec3(-p.z, 0.0, p.x) / r;
                float g = sqrt((1.0 - 1.0 / r) * (1.0 - speed * speed)) / (1.0 - speed * dot(tangent, view));
                vec4 gas = diskSample(p, g, t);
#if DEBUG_MODE == 3
                gas = vec4((hits == 0 ? vec3(0.8, 0.28, 0.08) : vec3(0.1, 0.55, 1.0)) * gas.a, gas.a);
#elif DEBUG_MODE == 6
                gas = vec4(vec3(saturate(g - 1.0) * 3.0, 0.15, saturate(1.0 - g) * 3.0) * 0.3, 1.0);
#elif DEBUG_MODE == 5
                gas = vec4(vec3(gas.a) * 0.25, gas.a);
#endif
                col += transmit * gas.rgb;
                transmit *= 1.0 - gas.a;
                hits++;
            }
            crossing += PI;
        }
        if (transmit < 0.01) return col;
        if (next.x >= 1.0 || sine < 1e-7) return col; // captured: the shadow
        if (next.x <= 0.0 && orbit.y >= 0.0) return col; // a steep inbound ray overshot in one step: captured
        if (next.x <= 0.0) {
            // Escaped. From the last state, the rest of the path is a straight line (the remaining bend
            // out here is far below a pixel), so its direction at infinity is exact and smooth from
            // pixel to pixel: no interpolation inside the integration step.
            float escape = phi + atan(orbit.x, -orbit.y);
            skyDir = cos(escape) * radial + sin(escape) * side;
            transmitOut = transmit;
#if DEBUG_MODE >= 3
            transmitOut = 0.0;
            return col + transmit * vec3(0.02);
#else
            return col;
#endif
        }
        orbit = next;
    }
    return col;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    float t = iTime;
    Shot s = shotAt(t);
    // Four rotated-grid rays. The disk is averaged in a compressed space (c / (1 + luma)) so hot edges
    // against the shadow stay antialiased in HDR. The sky is added linearly afterwards, so a star's
    // brightness never depends on where it falls between the four rays.
    const vec2 grid[4] = vec2[4](vec2(0.125, 0.375), vec2(-0.375, 0.125), vec2(0.375, -0.125), vec2(-0.125, -0.375));
    vec3 sum = vec3(0.0);
    vec3 dirs[4];
    float trans[4];
    int escaped = 0;
    for (int k = 0; k < 4; k++) {
        vec2 uv = (2.0 * (fragCoord + grid[k]) - iResolution.xy) / iResolution.y;
        vec3 c = traceRay(uv, s, t, trans[k], dirs[k]);
        sum += c / (1.0 + luminance(c));
        if (dot(dirs[k], dirs[k]) > 0.5) escaped++;
    }
    sum *= 0.25;
    vec3 col = sum / max(1.0 - luminance(sum), 1e-3);

#if DEBUG_MODE < 3
    if (escaped > 0) {
        // The lens Jacobian from the four rays (least squares; the grid's second moment is 0.3125 I).
        vec3 mean = vec3(0.0);
        float meanTrans = 0.0;
        for (int k = 0; k < 4; k++) { mean += dirs[k]; meanTrans += 0.25 * trans[k]; }
        mean = normalize(mean);
        vec3 e1 = normalize(cross(mean, abs(mean.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
        vec3 e2 = cross(mean, e1);
        float pixelAngle = 2.0 / (iResolution.y * s.focal); // unlensed: radians per pixel
        mat2 J = mat2(pixelAngle, 0.0, 0.0, pixelAngle);
        if (escaped == 4) {
            vec2 cx = vec2(0.0), cy = vec2(0.0);
            for (int k = 0; k < 4; k++) {
                vec3 dd = dirs[k] - mean;
                vec2 o = vec2(dot(dd, e1), dot(dd, e2));
                cx += o * grid[k].x;
                cy += o * grid[k].y;
            }
            J = mat2(cx, cy) / 0.3125;
        }
        // Star kernel in sky angles: the camera PSF pulled back through J, never narrower than a tiny
        // intrinsic size and never wider than the cell margin (only inside the caustic, where it is a blur).
        float sig = STAR_PSF;
        mat2 C = J * transpose(J) * (sig * sig);
        // Keep C well conditioned (it is near singular on the caustics around the photon ring).
        float floorVar = max(pow(0.04 * pixelAngle, 2.0), 1e-3 * (C[0][0] + C[1][1]));
        C += mat2(floorVar, 0.0, 0.0, floorVar);
        float detC = max(determinant(C), 1e-30);
        // Radiance per unit flux: a Gaussian of sigma STAR_PSF pixels whose total is the star's flux times
        // the lens magnification mu = pixelAngle^2 / |det J| (dimmer where the sky is squeezed, brighter
        // along the Einstein ring). Written with det C so it stays finite on the caustics; mu is capped.
        float norm = min(pixelAngle * pixelAngle / (TAU * sqrt(detC)), MAX_MAGNIFY / (TAU * sig * sig));
        float capVar = pow(0.5 * PI / 78.0 / 3.0, 2.0); // 3 sigma within one cell of the finest layer
        float tr = C[0][0] + C[1][1];
        if (tr > capVar) C *= capVar / tr;      // only on the caustics, where a star is a blur anyway
        mat2 P = inverse(C);
        // One sky lookup per pixel: the kernel already spans the pixel footprint.
        col += meanTrans * sky(mean, e1, e2, P, norm);
    }
#endif
    fragColor = vec4(col, 1.0);
}
