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
vec3 sky(vec3 dir) {
        vec3 col = vec3(0.0016, 0.0015, 0.0014);
    // A faint warm dust band tilted across the sky.
    float band = exp(-14.0 * pow(dot(dir, normalize(vec3(0.25, 0.92, -0.3))), 2.0));
    float dust = 0.5 + 0.5 * fbm(dir * 3.0, 5, 2.02, 0.52);
    col += vec3(0.020, 0.0145, 0.010) * band * dust * dust;
    // Two layers of stars in 3D direction cells (no stretching at the poles); colour and brightness per cell.
    for (int k = 0; k < 2; k++) {
        float scale = k == 0 ? 34.0 : 80.0;
        vec3 cell = dir * scale + float(k) * 19.0;
        vec3 id = floor(cell);
        vec3 h = hash33(id + 113.0 * float(k));
        vec3 star = id + mix(vec3(0.25), vec3(0.75), h);
        float d2 = dot2(cell - star) - pow(dot(cell - star, dir), 2.0);
        float on = step(STAR_DENSITY - 0.03 * float(k), hash13(id * 1.31 + 7.0));
        float sigma = 0.7 * scale * 2.0 / (iResolution.y * 3.0); // about 0.7 px, in cell units
        float mag = (k == 0 ? 6.0 : 2.2) * (0.15 + 0.85 * h.z * h.z * h.z);
        col += on * mag * exp(-0.5 * d2 / (sigma * sigma))
             * mix(vec3(1.0, 0.72, 0.46), vec3(0.85, 0.9, 1.0), h.x);
    }
    return col;
}

// ---- one ray --------------------------------------------------------------------------------------
vec3 traceRay(vec2 uv, Shot s, float t) {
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
        if (next.x <= 0.0) {
            float escape = phi + ANGLE_STEP * orbit.x / (orbit.x - next.x);
            vec3 dir = cos(escape) * radial + sin(escape) * side;
#if DEBUG_MODE >= 3
            return col + transmit * vec3(0.02);
#else
            return col + transmit * sky(dir);
#endif
        }
        orbit = next;
    }
    return col;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    float t = iTime;
    Shot s = shotAt(t);
    // Four rotated-grid rays. Average in a compressed space (c / (1 + luma)) so hot disk edges
    // against the shadow stay antialiased in HDR, then expand back for the bloom pass.
    const vec2 grid[4] = vec2[4](vec2(0.125, 0.375), vec2(-0.375, 0.125), vec2(0.375, -0.125), vec2(-0.125, -0.375));
    vec3 sum = vec3(0.0);
    for (int k = 0; k < 4; k++) {
        vec2 uv = (2.0 * (fragCoord + grid[k]) - iResolution.xy) / iResolution.y;
        vec3 c = traceRay(uv, s, t);
        sum += c / (1.0 + luminance(c));
    }
    sum *= 0.25;
    fragColor = vec4(sum / max(1.0 - luminance(sum), 1e-3), 1.0);
}
