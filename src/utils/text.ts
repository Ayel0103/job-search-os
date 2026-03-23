/**
 * Converts an array of strings to a single string for display in a textarea.
 * @param list - Array of strings to join
 * @param separator - The separator to use between items (default: '\n')
 */
export function listToEditorText(list: string[], separator = '\n'): string {
  return list.join(separator);
}

/**
 * Converts a textarea string back to an array of strings.
 * @param text - The text to split
 * @param separator - The separator to split on (default: '\n')
 */
export function editorTextToList(text: string, separator = '\n'): string[] {
  return text
    .split(separator)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}
