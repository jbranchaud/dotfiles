// Desaturate + darken the window while Ghostty is unfocused, so it's obvious
// keystrokes won't land here. Tune DESATURATE (0-1) and BRIGHTNESS (0-1).
const float DESATURATE = 0.7;
const float BRIGHTNESS = 0.55;

void mainImage(out vec4 fragColor, in vec2 fragCoord)
{
    vec4 c = texture(iChannel0, fragCoord / iResolution.xy);
    if (iFocus == 0) {
        float g = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        c.rgb = mix(c.rgb, vec3(g), DESATURATE) * BRIGHTNESS;
    }
    fragColor = c;
}
