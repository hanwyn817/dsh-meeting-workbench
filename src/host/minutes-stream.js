// Decode only the top-level body string. Full JSON validation still gates adoption.
export function minutesDecoder(emit) {
  let depth = 0, quoted = false, escaped = false, token = '', key = ''
  let expectingBody = false, readingBody = false, finished = false
  return chunk => {
    if (finished) return
    let output = ''
    for (const char of chunk) {
      if (!depth && char !== '{') continue
      if (expectingBody) {
        if (/\s/.test(char)) continue
        if (char !== '"') { finished = true; break }
        expectingBody = false
        readingBody = true
      }
      if (quoted) {
        if (escaped || char === '\\') {
          token += char
          if (token === '\\' || (token.startsWith('\\u') && token.length < 6)) {
            escaped = true
            continue
          }
          try { token = JSON.parse('"' + token + '"') } catch { finished = true; break }
          escaped = false
          if (readingBody) output += token
          else key += token
          token = ''
        } else if (char === '"') {
          quoted = false
          if (readingBody) { finished = true; break }
        } else if (readingBody) output += char
        else if (depth === 1 && key.length < 10) key += char
      } else if (char === '{' || char === '[') depth++
      else if (char === '}' || char === ']') {
        depth--
        if (depth === 0) { finished = true; break }
      } else if (char === '"') {
        quoted = true
        key = ''
      } else if (char === ':' && depth === 1 && key === '会议决议正文') expectingBody = true
      else if (!/\s/.test(char)) key = ''
    }
    if (output) emit(output)
  }
}
