let socket, hear

export const on = () => !!socket
export function send(m) {
  if (socket?.readyState === 1) socket.send(JSON.stringify(m))
}
export function connect(first, handler) {
  drop()
  hear = handler
  const mine = (socket = new WebSocket(location.origin.replace('http', 'ws') + '/team'))
  mine.onopen = () => mine.send(JSON.stringify(first))
  mine.onmessage = ({ data }) => mine === socket && hear(JSON.parse(data))
  mine.onclose = () => {
    if (mine !== socket) return
    socket = null
    hear({ t: 'lost' })
  }
}
export function drop() {
  const old = socket
  socket = null
  old?.close()
}
