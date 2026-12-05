// Keyboard and button input. Letters type into the answer, Enter submits,
// Backspace deletes. ? hints and Escape skips: H, S and M are typeable letters
// (HELIPORT, SMOG, MODEM), so they must not double as shortcuts. Buttons mirror
// the same actions so the whole game is playable with a mouse too.
export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;
export const ACTION_SKIP = 4;
export const ACTION_MUTE = 8;

export function createInput(onKey) {
  const actions = { value: 0 };
  const keys = new Set();

  function press(action) {
    actions.value |= action;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      onKey(key.toUpperCase());
    } else if (key === 'Backspace') {
      onKey('\b');
    } else if (key === 'Enter') {
      press(ACTION_CONFIRM);
    } else if (key === '?') {
      press(ACTION_HINT);
    } else if (key === 'Escape') {
      press(ACTION_SKIP);
    }
  });

  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.getAttribute('data-action');
      if (action === 'confirm') press(ACTION_CONFIRM);
      else if (action === 'hint') press(ACTION_HINT);
      else if (action === 'skip') press(ACTION_SKIP);
      else if (action === 'mute') press(ACTION_MUTE);
      else if (action === 'type') onKey(button.getAttribute('data-letter'));
    });
  });

  return {
    takeActions() {
      const value = actions.value;
      actions.value = 0;
      return value;
    },
    keys,
  };
}
