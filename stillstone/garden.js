(() => {
  'use strict'
  const levels = [{"start": [5], "walls": [10], "lamps": [3, 12], "par": 2}, {"start": [0, 14], "walls": [10, 11], "lamps": [3, 9], "par": 3}, {"start": [2, 3], "walls": [7, 9], "lamps": [5, 6], "par": 4}]
  const id = key => document.getElementById(key)
  const board = id('board')
  const directions = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-4, ArrowDown:4}
  let index = 0, level, history, finished, pieces, lamps, beams, pointer
  const row = p => Math.floor(p/4), col = p => p%4
  const canStep = (p,d) => p+d>=0 && p+d<16 && (Math.abs(d)===4 || row(p)===row(p+d))
  const place = (node,p) => { node.style.transform = 'translate('+col(p)*100+'%,'+row(p)*100+'%)' }
  function cell(kind, p) {
    const node = document.createElement('span')
    node.className = kind
    place(node,p)
    board.appendChild(node)
    return node
  }
  function reset() {
    level = levels[index]
    history = [level.start]
    board.replaceChildren()
    beams = Array.from({length:16},(_,p) => cell('tile',p))
    level.walls.forEach(p=>cell('boulder',p))
    lamps = level.lamps.map(p=>cell('lamp',p))
    pieces = level.start.map(p=>cell('stone',p))
    render()
  }
  function slide(d) {
    if (finished || ![-4,4,-1,1].includes(d)) return
    const last = history.at(-1), target = last.slice()
    const occupied = new Set([...level.lamps,...level.walls])
    const order = last.map((p,i)=>i).sort((a,b)=>d*(last[b]-last[a]))
    for (const i of order) {
      let p = last[i]
      while (canStep(p,d) && !occupied.has(p+d)) p+=d
      target[i]=p
      occupied.add(p)
    }
    if (last.every((p,i)=>target[i]===p)) return
    history.push(target)
    render()
  }
  function render() {
    const stones = history.at(-1)
    const light = new Set()
    beams.forEach(b=>b.className='tile')
    stones.forEach((p,i) => {
      place(pieces[i],p)
      for (const d of [-4,4,-1,1]) {
        let q=p
        while (canStep(q,d) && !level.walls.includes(q+d)) {
          q+=d
          light.add(q)
          beams[q].classList.add(Math.abs(d)===1?'horizontal':'vertical')
        }
      }
      beams[p].classList.add('vertical','horizontal')
    })
    level.lamps.forEach((p,i)=>lamps[i].classList.toggle('on',light.has(p)))
    const lit = level.lamps.filter(p=>light.has(p)).length
    finished = lit===level.lamps.length
    const moves = history.length-1
    id('count').textContent = 'Garden '+(index+1)+' of '+levels.length
    id('turns').textContent = moves+(moves===1?' move':' moves')+' · Par '+level.par
    const describe = values => values.map(p=>'row '+(row(p)+1)+', column '+(col(p)+1)).join(' and ')
    const layout = '4 by 4. Stones at '+describe(stones)+'. Lanterns at '+describe(level.lamps)+'. Boulders at '+describe(level.walls)+'.'
    board.setAttribute('aria-label',layout)
    const lastGarden = index===levels.length-1
    const status = finished ? (lastGarden?'All three gardens lit.':'Both lanterns lit.') :
      moves===0 ? 'Swipe the sand or use the arrows.' : lit+' of 2 lanterns lit'
    id('announce').textContent = status
    id('announce').setAttribute('aria-label', status+' '+layout)
    id('arrows').hidden = finished
    id('next').hidden = !finished
    id('next').textContent = lastGarden?'Play again':'Next garden'
    id('undo').disabled = moves===0
  }
  id('arrows').addEventListener('click',e=>slide(Number(e.target.dataset.move)))
  id('undo').onclick = () => { if(history.length>1){history.pop(); render()} }
  id('reset').onclick = reset
  id('next').onclick = () => { index = (index+1)%levels.length; reset() }
  document.addEventListener('keydown', e => {
    const d = directions[e.key]
    if(!d || e.altKey || e.ctrlKey || e.metaKey || finished) return
    const rect = board.getBoundingClientRect()
    if(rect.bottom<0 || rect.top>window.innerHeight) return
    e.preventDefault()
    if(!e.repeat) slide(d)
  })
  board.addEventListener('pointerdown', e=>{
    if(!e.isPrimary || e.button!==0) return
    board.setPointerCapture(e.pointerId)
    pointer = {x:e.clientX,y:e.clientY,id:e.pointerId}
  })
  board.addEventListener('pointercancel',()=>{ pointer=null })
  board.addEventListener('pointerup',e=>{
    if(!pointer || pointer.id!==e.pointerId) return
    const x=e.clientX-pointer.x,y=e.clientY-pointer.y
    pointer=null
    if(Math.max(Math.abs(x),Math.abs(y))>=15) slide(Math.abs(x)>Math.abs(y)?Math.sign(x):4*Math.sign(y))
  })
  reset()
  document.querySelector('.game').hidden=false
})()
