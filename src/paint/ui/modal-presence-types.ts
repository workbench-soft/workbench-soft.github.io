export type ModalPresencePort = {
  // Returns the release, which counts once however often it is called.
  enter: () => () => void;
};
