// The task stores four underscores per gap, regardless of the actual suffix length.
export function readLayout(task, key) {
  const fragments = task.split("____");
  const words = key.split(", ");
  if (fragments.length !== words.length + 1) return [];
  let offset = 0;
  return words.map((word, i) => {
    const prefix = word.slice(0, Math.floor(word.length / 2));
    const gap = { before: fragments[i].slice(0, fragments[i].length - prefix.length),
      prefix, size: word.length - prefix.length, offset };
    offset += gap.size;
    return gap;
  });
}

export const LetterGaps = {
  props: ["session", "formatBionic"],
  emits: ["edit"],
  setup(props, { emit }) {
    const gaps = Vue.computed(() => readLayout(props.session.task, props.session.key));
    const tail = Vue.computed(() => props.session.task.split("____").at(-1));
    const root = Vue.ref(null);
    function focusCell(index) {
      const field = root.value.querySelector('[data-cell="' + index + '"]');
      if (field) { field.focus(); field.select(); }
    }
    function edit(index, value) {
      const last = gaps.value.at(-1);
      const size = last.offset + last.size;
      const cells = props.session.letters.padEnd(size, "_").split("");
      const chars = Array.from(value).filter(c => /^[\p{L}'’-]$/u.test(c));
      if (!chars.length) cells[index] = "_";
      else cells.splice(index, Math.min(chars.length, size-index), ...chars.slice(0, size-index));
      const letters = cells.join("");
      const answer = gaps.value.map(g => g.prefix + letters.slice(g.offset, g.offset + g.size)).join(", ");
      emit("edit", { letters, answer: /^_*$/.test(letters) ? "" : answer });
      return Math.min(size - 1, index + chars.length);
    }
    function input(event, index) {
      const field = event.target;
      const next = edit(index, field.value);
      field.value = props.session.letters[index]?.replace("_", "") || "";
      focusCell(next);
    }
    function keydown(event, index) {
      if (event.key === "Backspace") {
        event.preventDefault();
        const pos = event.target.value ? index : Math.max(0, index - 1);
        edit(pos, ""); focusCell(pos);
      } else if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault(); focusCell(index + (event.key === "ArrowLeft" ? -1 : 1));
      }
    }
    function paste(event, index) {
      focusCell(edit(index, event.clipboardData.getData("text")));
    }
    return { root, gaps, tail, input, keydown, paste };
  },
  template: `<div class="prompt letter-prompt" ref="root"><template v-for="(g,i) in gaps" :key="i"><span v-html="formatBionic(g.before)"></span><span class="gap-word"><span v-html="formatBionic(g.prefix)"></span><input v-for="n in g.size" :key="n" type="text" class="letter-cell" maxlength="1" autocomplete="off" autocapitalize="off" :spellcheck="false" :aria-label="'Word '+(i+1)+', letter '+n+' of '+g.size" :data-cell="g.offset+n-1" :value="(session.letters[g.offset+n-1] || '').replace('_','')" @focus="$event.target.select()" @input="input($event,g.offset+n-1)" @keydown="keydown($event,g.offset+n-1)" @paste.prevent="paste($event,g.offset+n-1)"></span></template><span v-html="formatBionic(tail)"></span></div>`
};
