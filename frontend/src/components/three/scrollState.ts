export const scroll = {
  progress: 0, // raw scroll position of the journey, 0 to 1
  smooth: 0, // eased version used by the camera and the moon
  dark: 1, // 1 = dark theme, 0 = light theme (fades smoothly between)
  active: true,
  // Set by the 3D scene so the stage can pause rendering when off screen
  onActive: null as ((active: boolean) => void) | null,
};