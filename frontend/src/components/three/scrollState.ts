export const scroll = {
  progress: 0, // raw scroll position of the journey, 0 to 1
  smooth: 0, // scroll position the camera reads (page on desktop, local on phones)
  dark: 1, // 1 = dark theme, 0 = light theme (fades smoothly between)
  active: true,
  // Desktop only: 0 while the hero is on screen, then 0-1 over the lift-off
  // into the Kingdom map. The opening shot is a title card, so the globe keeps
  // one pose for the whole hero: the same scroll position always renders the
  // same frame, whichever way and however fast the page is scrolled.
  opening: 0,
  // Mobile only: 0-1 through the opening shot (1.25 viewports). The globe
  // spreads over the first 60% and fades over the last 40%, and every value
  // derived from it is absolute, so scrolling back up rewinds the same frames.
  local: 0,
  // Mobile only: the globe has scrolled fully out of frame, so stop drawing.
  hidden: false,
  // Set by the 3D scene so the stage can pause rendering when off screen
  onActive: null as ((active: boolean) => void) | null,
  onHidden: null as ((hidden: boolean) => void) | null,
};