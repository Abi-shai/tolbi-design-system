// A story's picture (a basemap's render): Vite hands back its URL. Not shipped: the package's
// `files` leave out every stories-assets folder.
declare module '*.png' {
  const url: string
  export default url
}
