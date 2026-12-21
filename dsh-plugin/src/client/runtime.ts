// The DSH client module table hands every bundle the same React instance.
// Keep hooks on this object; never bundle a second React copy.
const React: typeof import('react') = require('react')

export { React }
export const h = React.createElement
