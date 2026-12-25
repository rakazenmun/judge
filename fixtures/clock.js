const real = Date.now
let shift = 0
Date.now = () => real() + shift
process.on('SIGUSR2', () => (shift += 3600000))
