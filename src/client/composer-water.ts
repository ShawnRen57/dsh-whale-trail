/** Native events stay with Harness. Only the caret's screen position leaves this adapter. */
export function attachComposerWater(hero: HTMLElement, canAnimate: () => boolean, emit: (x:number,y:number)=>void) {
  const doc = hero.ownerDocument, view = doc.defaultView;
  if (!view || !hero.matches('[data-phase="hero"]') || !hero.querySelector('[data-composer-card]')) return () => {};
  const selector = '[data-composer-card] [data-composer-input]';
  let composing: Element | null = null;
  let pending = 0;
  hero.setAttribute('data-whale-composer','');

  function editorFor(event: Event) {
    const target = event.target;
    if (!(target instanceof view!.Element) || !hero.matches('[data-phase="hero"]')) return null;
    const editor = target.closest<HTMLElement>(selector);
    return editor && hero.contains(editor) && editor.getAttribute('aria-disabled') !== 'true'
      && !editor.matches(':disabled,[contenteditable="false"]') ? editor : null;
  }
  function schedule(editor: HTMLElement) {
    if (pending || doc.hidden || !canAnimate()) return;
    pending = view!.requestAnimationFrame(() => {
      pending = 0;
      if (!hero.isConnected || !hero.matches('[data-phase="hero"]') || !hero.contains(editor) || doc.hidden || !canAnimate()) return;
      const box = editor.getBoundingClientRect();
      const card = editor.closest('[data-composer-card]')!.getBoundingClientRect();
      if (!box.width || !box.height || !card.width) return;
      let caretX = box.left + 6;
      const selection = doc.getSelection();
      if (selection?.rangeCount && editor.contains(selection.focusNode)) {
        const range = selection.getRangeAt(0).cloneRange();
        range.collapse(true);
        const caret = range.getBoundingClientRect?.();
        if (caret?.height) caretX = caret.left;
      }
      // The native editor is an opaque surface. Release bubbles at its upper glass edge,
      // aligned to the real caret even after multiline wrapping, zoom or a sidebar resize.
      emit(Math.max(box.left, Math.min(box.right, caretX)), card.top - 4);
    });
  }
  const start = (e: Event) => { composing = editorFor(e); };
  const end = (e: CompositionEvent) => {
    const editor = editorFor(e);
    composing = null;
    if (editor && e.data) schedule(editor);
  };
  const input = (e: Event) => {
    const edit = e as InputEvent, editor = editorFor(e);
    if (!editor || composing === editor || edit.isComposing) return;
    if (/^insert/.test(edit.inputType) && edit.inputType !== 'insertCompositionText') schedule(editor);
  };
  const blur = () => { composing = null; };
  hero.addEventListener('input', input, true);
  hero.addEventListener('compositionstart', start, true);
  hero.addEventListener('compositionend', end, true);
  hero.addEventListener('focusout', blur);
  return () => {
    if (pending) view.cancelAnimationFrame(pending);
    hero.removeAttribute('data-whale-composer');
    hero.removeEventListener('input', input, true);
    hero.removeEventListener('compositionstart', start, true);
    hero.removeEventListener('compositionend', end, true);
    hero.removeEventListener('focusout', blur);
  };
}
