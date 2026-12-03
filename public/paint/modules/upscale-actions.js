const clickActions = {
  modelDownloadAll: 'downloadAll',
  modelDownloadCancel: 'cancelDownload',
  modelPersist: 'persist',
  runtimeDelete: 'deleteRuntime',
  upscaleClose: 'close',
  upscaleCompare: 'compare',
  upscaleSave: 'save',
  upscaleUse: 'use',
};

// A shared action contract; no copying handlers from legacy DOM nodes.
export function dispatchUpscaleAction(actions, type, id) {
  if (type === 'click' && Object.hasOwn(clickActions, id)) {
    void actions[clickActions[id]]();
  } else if (
    (type === 'input' && ['seedvr2Resolution', 'seedvr2Maximum'].includes(id)) ||
    (type === 'change' && ['seedvr2Half', 'upscaleModel', 'upscaleFactor'].includes(id))
  ) {
    actions.options();
  }
}

export function bindNativeUpscaleActions(form, actions) {
  for (const type of ['click', 'input', 'change']) {
    form.addEventListener(type, (event) => dispatchUpscaleAction(actions, type, event.target.id));
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void actions.start();
  });
}
