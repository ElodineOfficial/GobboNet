# RAG Storybook: a worked example in its "?" note

Asked for on 11 December 2026 (from Discord requests).

The "?" beside the RAG Storybook in the character editor now ends with a
worked example, in Eli's words and kept exactly as written:

    # CharacterName, [.number word, .number add another word]
    Your RAG entry

    Not So Practical example:
    # Elodine, [.7 goblin, .4 ranting, 1.0 jeezypeeps]
    If you wanted to this is where you could put a giant block of text. ...

The explanation that was already in the note stays above it.

- chat.html: a `<pre class="tip-example">` at the end of `#tip-storybook`.
  Its line breaks are written as `&#10;` so the note stays on one source line
  (tests/test-hint-tooltips.mjs reads notes that way).
- css/13-components.css: `.tip-example` keeps the text as written
  (pre-wrap, wraps long lines) and sets it apart from the explanation.
- tests/test-rag-example.mjs: the text is word for word, and the example
  parses and fires as it says: the name alone; a ranting goblin (.7 + .4);
  "jeezypeeps" alone (1.0); not goblin (.7) or ranting (.4) alone.
