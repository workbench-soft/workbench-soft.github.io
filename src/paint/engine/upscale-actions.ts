import type { UpscaleActions, UpscaleOption } from '../ui/upscale-dialog-types';

const clickActions: Record<string, Exclude<keyof UpscaleActions, 'setOption'>> = {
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
export function dispatchUpscaleAction(
  actions: UpscaleActions,
  type: string,
  id: string,
  value: string | boolean | undefined = undefined,
) {
  if (type === 'click' && Object.hasOwn(clickActions, id)) {
    void actions[clickActions[id]]();
  } else if (
    (type === 'input' && ['seedvr2Resolution', 'seedvr2Maximum'].includes(id)) ||
    (type === 'change' && ['seedvr2Half', 'upscaleModel', 'upscaleFactor'].includes(id))
  ) {
    const key = (
      {
        seedvr2Resolution: 'resolution',
        seedvr2Maximum: 'maximum',
        seedvr2Half: 'half',
        upscaleModel: 'model',
        upscaleFactor: 'factor',
      } as Record<string, UpscaleOption>
    )[id];
    actions.setOption(key, value!);
  }
}

export function bindNativeUpscaleActions(form: EventTarget, actions: UpscaleActions) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  for (const type of ['click', 'input', 'change']) {
    form.addEventListener(
      type,
      (event) => {
        const target = event.target as HTMLInputElement;
        dispatchUpscaleAction(actions, type, target.id, target.type === 'checkbox' ? target.checked : target.value);
      },
      options,
    );
  }
  form.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      void actions.start();
    },
    options,
  );
  return () => controller.abort();
}
