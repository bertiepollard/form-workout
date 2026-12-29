if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.error)
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  const button = document.createElement('button')
  button.textContent = 'Install FORM'
  button.style.margin = '12px auto 0'
  document.querySelector('header').after(button)
  button.onclick = () => {
    event.prompt()
    button.remove()
  }
  window.addEventListener('appinstalled', () => button.remove(), {once:true})
})
