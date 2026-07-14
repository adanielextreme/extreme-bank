document.addEventListener('DOMContentLoaded', () => {
	const state = { attendees: [] }

	function setState(patch) {
		Object.assign(state, patch)
		render()
	}

	function render() {
		const listEl = document.getElementById('attendeesList')
		const summaryEl = document.getElementById('summary')
		if (!listEl || !summaryEl) return
		listEl.innerHTML = ''

		const total = state.attendees.length
		const attending = state.attendees.filter(a => a.attending).length
		summaryEl.innerHTML = `<div class="mb-2"><strong>${attending}</strong> attending • ${total} responded</div>`



		if (total === 0) {
			listEl.innerHTML = '<li class="list-group-item">No responses yet</li>'
			return
		}

		state.attendees.forEach((p, i) => {
			const li = document.createElement('li')
			li.className = 'list-group-item d-flex justify-content-between align-items-center'
			// animate new list items
			li.classList.add('animate-in')

			const left = document.createElement('div')
			const name = document.createElement('div')
			name.innerHTML = `<strong>${escapeHtml(p.name)}</strong>`
			const meta = document.createElement('div')
			meta.className = 'text-muted small'
			meta.textContent = p.attending ? 'Attending' : 'Not attending'
			left.appendChild(name)
			left.appendChild(meta)

			const right = document.createElement('div')
			const remove = document.createElement('button')
			remove.className = 'btn btn-sm btn-outline-danger me-2'
			remove.textContent = 'Remove'
			remove.onclick = () => { state.attendees.splice(i,1); setState({ attendees: state.attendees }) }

			const toggle = document.createElement('button')
			toggle.className = 'btn btn-sm btn-outline-secondary'
			toggle.textContent = p.attending ? 'Set Not Attending' : 'Set Attending'
			toggle.onclick = () => { p.attending = !p.attending; setState({ attendees: state.attendees }) }

			right.appendChild(remove)
			right.appendChild(toggle)

			li.appendChild(left)
			li.appendChild(right)
			listEl.appendChild(li)
		})
	}

	function escapeHtml(s) { return String(s).replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c])) }

	const formEl = document.getElementById('rsvpForm')
	if (formEl) {
		formEl.addEventListener('submit', e => {
			e.preventDefault()
			const name = document.getElementById('nameInput').value.trim()
			const attending = document.getElementById('attendSelect').value === 'yes'
			if (!name) return
			state.attendees.push({ name, attending })
			formEl.reset()
			setState({ attendees: state.attendees })
		})
	} else {
		console.warn('rsvpForm element not found')
	}

	render()

	// page entrance animation
	const pageContainer = document.querySelector('.container')
	if (pageContainer) requestAnimationFrame(() => pageContainer.classList.add('loaded'))

	// lever toggle for hiding/showing the whole page container
	const lever = document.getElementById('lever')
	if (lever && pageContainer) {
		// initialize lever state
		lever.setAttribute('aria-pressed', 'true')
		lever.classList.add('active')
		lever.textContent = '⚙'

		lever.addEventListener('click', () => {
			const hidden = pageContainer.classList.toggle('hidden')
			// aria-pressed true when visible
			lever.setAttribute('aria-pressed', String(!hidden))
			lever.classList.toggle('active', !hidden)
			lever.textContent = hidden ? '👁' : '⚙'
			lever.title = hidden ? 'Show page' : 'Hide page'
			if (hidden) {
				pageContainer.classList.remove('loaded')
			} else {
				requestAnimationFrame(() => pageContainer.classList.add('loaded'))
			}
		})

		// keyboard shortcut: Shift+L toggles lever
		document.addEventListener('keydown', (e) => {
			if ((e.shiftKey || e.metaKey) && e.key.toLowerCase() === 'l') {
				e.preventDefault()
				lever.click()
			}
		})
	}
})

