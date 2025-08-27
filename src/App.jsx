import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

function App() {
	const [messages, setMessages] = useState([
		{ id: 'sys-hello', role: 'assistant', content: 'Hi! Ask me anything.' },
	])
	const [input, setInput] = useState('')
	const [isSending, setIsSending] = useState(false)
	const [model, setModel] = useState('openrouter/auto')
	const [apiKey, setApiKey] = useState(() => localStorage.getItem('OPENROUTER_API_KEY') || '')
	const endRef = useRef(null)

	useEffect(() => {
		endRef.current?.scrollIntoView({ behavior: 'smooth' })
	}, [messages])

	useEffect(() => {
		localStorage.setItem('OPENROUTER_API_KEY', apiKey)
	}, [apiKey])

	const canSend = useMemo(() => input.trim().length > 0 && !isSending, [input, isSending])

	async function sendMessage(e) {
		e?.preventDefault?.()
		if (!canSend) return
		const userText = input.trim()
		setInput('')
		const userMsg = { id: `u-${Date.now()}`, role: 'user', content: userText }
		setMessages((prev) => [...prev, userMsg])
		setIsSending(true)
		try {
			const reply = await fetchChatCompletion({ apiKey, model, messages: [...messages, userMsg] })
			const assistantMsg = { id: `a-${Date.now()}`, role: 'assistant', content: reply }
			setMessages((prev) => [...prev, assistantMsg])
		} catch (err) {
			setMessages((prev) => [
				...prev,
				{ id: `e-${Date.now()}`, role: 'assistant', content: `Error: ${err?.message || 'Failed to fetch'}` },
			])
		} finally {
			setIsSending(false)
		}
	}

	return (
		<div className="chat-app">
			<header className="chat-header">
				<h1>AI Chat</h1>
				<div className="controls">
					<select value={model} onChange={(e) => setModel(e.target.value)} aria-label="Model">
						<option value="openrouter/auto">OpenRouter Auto (free-tier capable)</option>
						<option value="meta-llama/llama-3.1-8b-instruct:free">Llama 3.1 8B (free)</option>
						<option value="google/gemini-flash-1.5:free">Gemini Flash (free)</option>
					</select>
					<input
						type="password"
						placeholder="OpenRouter API Key"
						value={apiKey}
						onChange={(e) => setApiKey(e.target.value)}
						className="apikey"
					/>
				</div>
			</header>

			<main className="chat-main">
				<ul className="messages">
					{messages.map((m) => (
						<li key={m.id} className={`msg ${m.role}`}>
							<div className="bubble">{m.content}</div>
						</li>
					))}
					<li ref={endRef} />
				</ul>
			</main>

			<form className="chat-input" onSubmit={sendMessage}>
				<input
					type="text"
					value={input}
					onChange={(e) => setInput(e.target.value)}
					placeholder="Type a message..."
					aria-label="Message"
				/>
				<button type="submit" disabled={!canSend}>{isSending ? 'Sending...' : 'Send'}</button>
			</form>
		</div>
	)
}

async function fetchChatCompletion({ apiKey, model, messages }) {
	const url = 'https://openrouter.ai/api/v1/chat/completions'
	const headers = {
		'Content-Type': 'application/json',
		Authorization: apiKey ? `Bearer ${apiKey}` : '',
		'HTTP-Referer': window?.location?.origin || 'http://localhost',
		'X-Title': 'AI Chat via OpenRouter',
	}
	const body = {
		model,
		messages: messages.map((m) => ({ role: m.role, content: m.content })),
		stream: false,
	}
	if (!headers.Authorization) {
		throw new Error('Set your OpenRouter API key to send messages.')
	}
	const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
	if (!res.ok) {
		const errText = await res.text().catch(() => '')
		throw new Error(`HTTP ${res.status}: ${errText || res.statusText}`)
	}
	const data = await res.json()
	const text = data?.choices?.[0]?.message?.content || ''
	return text
}

export default App
