// LAST LIGHT — opening shot. Image pass: bloom from Buffer A's mip chain, lens falloff, grain,
// exposure ramp, AgX tonemap (punchy look), then sRGB and dither once.
// Channels: iChannel0 = Buffer A (linear HDR, filter: mipmap, wrap: clamp).

#define DEBUG_MODE 0 // 0 final, 1 bloom only, 2 no bloom

// ---- art controls -------------------------------------------------------------------------------
const float EXPOSURE    = 1.15;
const float BLOOM       = 0.085;  // how much of the blurred light is added back
const float BLOOM_WARM  = 0.35;   // tints the halo toward the disk's own amber
const float GRAIN       = 0.012;  // photon-like grain, kept subtle so 1080p compresses cleanly
const float FOCAL       = 3.0;    // matches the shot's lens for the cos^4 falloff
const float FADE_IN     = 1.4;    // seconds from black

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 st = fragCoord / iResolution.xy;
    vec2 uv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
    vec3 hdr = texture(iChannel0, st, 0.0).rgb;

    // Wide, soft bloom: a weighted sum of coarse mips (each level twice as wide as the last).
    vec3 bloom = vec3(0.0);
    float weight = 0.0;
    for (int i = 2; i <= 7; i++) {
        float w = pow(1.6, float(i - 2));
        bloom += w * textureLod(iChannel0, st, float(i)).rgb;
        weight += w;
    }
    bloom /= weight;
    bloom = mix(bloom, bloom * vec3(1.15, 0.9, 0.7), BLOOM_WARM);

#if DEBUG_MODE == 1
    vec3 col = bloom * BLOOM * 4.0;
#elif DEBUG_MODE == 2
    vec3 col = hdr;
#else
    vec3 col = hdr + BLOOM * bloom;
#endif
    col *= vignette(uv, FOCAL);
    float n = hash13(vec3(fragCoord, float(iFrame))) * 2.0 - 1.0;
    col = filmGrain(col, GRAIN, n);
    col *= EXPOSURE * smoothstep(0.0, FADE_IN, iTime);
    col = linearToSrgb(tonemapAgXPunchy(max(col, 0.0)));
    fragColor = vec4(col + ditherTPDF(fragCoord, iFrame), 1.0);
}
