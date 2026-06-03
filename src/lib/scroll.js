// Smooth-scroll to a section id. Works under any router (used by landing nav/CTAs/footer).
export function scrollToId(id) {
  if (typeof document === 'undefined') return
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
