/** "Hysteresis in Pt/Co/SiO₂" becomes "hysteresis-in-pt-co-sio2", the address of a project on the Research page. */
export const projectId = (menuName = '') =>
  menuName
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
