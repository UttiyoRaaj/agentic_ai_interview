import { useState } from 'react'
import { BookOpen, Check, ChevronDown, ChevronRight, CircleCheck, Lightbulb, Search } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { interviewProjects } from './interviewData'
import 'katex/dist/katex.min.css'

type ReviewFilter = 'all' | 'to-review' | 'reviewed'

function MarkdownContent({ content, className = '' }: { content: string; className?: string }) {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {content}
      </ReactMarkdown>
    </div>
  )
}

function App() {
  const defaultProject = interviewProjects.find((project) => project.id === 'ai-qnas') ?? interviewProjects[0]
  const defaultModule = defaultProject.modules.find((module) => module.id === 'section-a') ?? defaultProject.modules[0]
  const [activeProjectId, setActiveProjectId] = useState(defaultProject.id)
  const [activeModuleId, setActiveModuleId] = useState(defaultModule?.id ?? '')
  const [query, setQuery] = useState('')
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all')
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set())
  const activeProject = interviewProjects.find((project) => project.id === activeProjectId) ?? interviewProjects[0]
  const activeModule = activeProject.modules.find((module) => module.id === activeModuleId) ?? activeProject.modules[0]
  const allQuestions = activeProject.modules.flatMap((module) =>
    module.questions.map((question) => ({ ...question, moduleId: module.id, moduleTitle: module.title })),
  )
  const normalizedQuery = query.trim().toLowerCase()
  const matchingQuestions = (normalizedQuery
    ? allQuestions.filter((question) =>
      `${question.question} ${question.answer} ${question.followUp} ${question.moduleTitle}`.toLowerCase().includes(normalizedQuery),
    )
    : activeModule ? activeModule.questions.map((question) => ({ ...question, moduleId: activeModule.id, moduleTitle: activeModule.title })) : [])
    .filter((question) => {
      if (reviewFilter === 'to-review') return !reviewedIds.has(question.id)
      if (reviewFilter === 'reviewed') return reviewedIds.has(question.id)
      return true
    })

  function toggleReviewed(id: string) {
    setReviewedIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const reviewedCount = allQuestions.filter((question) => reviewedIds.has(question.id)).length
  const progress = allQuestions.length ? Math.round((reviewedCount / allQuestions.length) * 100) : 0

  function switchProject(projectId: string) {
    const project = interviewProjects.find((item) => item.id === projectId)
    if (!project) return
    setActiveProjectId(project.id)
    setActiveModuleId((project.modules.find((module) => module.id === 'section-a') ?? project.modules[0])?.id ?? '')
    setQuery('')
    setReviewFilter('all')
  }

  return (
    <div className="app-shell study-app">
      <aside className="sidebar study-sidebar">
        <a className="brand" href="#overview" aria-label="Fieldnotes home">
          <span className="brand-mark"><BookOpen size={19} strokeWidth={2} /></span>
          <span>fieldnotes<span className="brand-period">.</span></span>
        </a>

        <label className="project-switcher">
          <span>ACTIVE PROJECT</span>
          <select aria-label="Select interview project" onChange={(event) => switchProject(event.target.value)} value={activeProject.id}>
            {interviewProjects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
        </label>
        <div className="module-nav-label">PROJECT MODULES <span>{String(activeProject.modules.length).padStart(2, '0')}</span></div>
        {activeProject.modules.length ? (
          <nav className="module-nav" aria-label="Interview modules">
            {activeProject.modules.map((module, index) => (
              <button
                className={`module-nav-item${activeModule?.id === module.id && !normalizedQuery ? ' selected' : ''}`}
                key={module.id}
                onClick={() => {
                  setActiveModuleId(module.id)
                  setQuery('')
                  setReviewFilter('all')
                }}
                type="button"
              >
                <span className="module-nav-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="module-nav-copy"><strong>{module.title}</strong><small>{module.questions.length ? `${module.questions.length} questions` : 'Reference notes'}</small></span>
                <ChevronRight className="module-nav-arrow" size={14} />
              </button>
            ))}
          </nav>
        ) : (
          <div className="empty-project-nav"><span>NO MODULES YET</span><p>Project notes will be organized here when you send them.</p></div>
        )}

        <div className="sidebar-bottom">
          <div className="sidebar-note study-note">
            <span className="note-icon"><Lightbulb size={17} /></span>
            <p>Use these as talking points. Keep the examples true to the work you personally owned.</p>
          </div>
          <div className="review-progress">
            <div className="review-progress-label"><span>Reviewed</span><strong>{reviewedCount} / {allQuestions.length}</strong></div>
            <div className="review-progress-track"><span style={{ width: `${progress}%` }} /></div>
          </div>
        </div>
      </aside>

      <main className="main-content study-main" id="overview">
        <header className="topbar study-topbar">
          <div className="breadcrumb"><span>{activeProject.name}</span><ChevronRight size={14} /><strong>{normalizedQuery ? 'Search results' : activeModule?.title ?? 'Project overview'}</strong></div>
          <label className="search-box study-search">
            <Search size={16} />
            <input aria-label="Search all interview questions" disabled={!activeProject.modules.length} onChange={(event) => setQuery(event.target.value)} placeholder={activeProject.modules.length ? 'Search this project' : 'No questions to search'} value={query} />
            {normalizedQuery && <button aria-label="Clear search" className="clear-search" onClick={() => setQuery('')} type="button">Clear</button>}
          </label>
        </header>

        <div className="page-wrap study-page">
          <section className="module-intro">
            <p className="eyebrow"><span className="eyebrow-dot" /> {activeProject.name.toUpperCase()}</p>
            <p className="project-description">{activeProject.description}</p>
            {!activeProject.modules.length ? (
              <div className="project-empty-state">
                <span className="project-empty-label">PROJECT SPACE READY</span>
                <h1>Agentic AI QnAs<span className="title-period">.</span></h1>
                <p className="module-summary">{activeProject.description}</p>
                <p className="ownership-note">This project is separate from the TCOE question bank. Its modules and answers will appear here as you send the additional Q&amp;A.</p>
              </div>
            ) : normalizedQuery ? (
              <>
                <h1>Search the <em>question bank.</em></h1>
                <p className="module-summary">Matching prompts and answers across {activeProject.name} modules.</p>
              </>
            ) : (
              <>
                <div className="module-title-line"><span className="module-overline">MODULE {String(activeProject.modules.findIndex((module) => module.id === activeModule?.id) + 1).padStart(2, '0')}</span><span className="module-count">{activeModule?.questions.length ? `${activeModule.questions.length} INTERVIEW PROMPTS` : 'REFERENCE NOTES'}</span></div>
                <h1>{activeModule?.title}<span className="title-period">.</span></h1>
                <p className="module-summary">{activeModule?.summary}</p>
              </>
            )}
            {!!activeProject.modules.length && <p className="ownership-note">{activeProject.id === 'ai-qnas' ? 'Candidate-reported themes, not verified PwC interview questions. Adapt the model answers to your own experience.' : 'Model answers are grounded in your notes. Adjust the wording to match your own role and decisions.'}</p>}
          </section>

          {activeProject.modules.length && (normalizedQuery || activeModule?.questions.length) ? <section className="question-section" aria-label="Interview questions and answers">
            <div className="question-toolbar">
              <div className="toolbar-heading"><span>QUESTION SET</span><strong>{matchingQuestions.length} <small>{matchingQuestions.length === 1 ? 'prompt' : 'prompts'}</small></strong></div>
              <div className="review-filters" aria-label="Filter prompts by review status">
                <button aria-pressed={reviewFilter === 'all'} className={reviewFilter === 'all' ? 'active' : ''} onClick={() => setReviewFilter('all')} type="button">All</button>
                <button aria-pressed={reviewFilter === 'to-review'} className={reviewFilter === 'to-review' ? 'active' : ''} onClick={() => setReviewFilter('to-review')} type="button">To review</button>
                <button aria-pressed={reviewFilter === 'reviewed'} className={reviewFilter === 'reviewed' ? 'active' : ''} onClick={() => setReviewFilter('reviewed')} type="button">Reviewed</button>
              </div>
            </div>

            {!normalizedQuery && activeModule?.leadMarkdown && <MarkdownContent className="module-lead" content={activeModule.leadMarkdown} />}

            {matchingQuestions.length ? (
              <div className="question-list">
                {matchingQuestions.map((question, index) => (
                  <article className="question-card" key={question.id}>
                    <div className="question-card-top">
                      <div className="question-labels"><span className="question-number">Q{String(question.sourceNumber ?? index + 1).padStart(2, '0')}</span>{normalizedQuery && <span className="result-module">{question.moduleTitle}</span>}</div>
                      <button
                        aria-pressed={reviewedIds.has(question.id)}
                        className={`review-button${reviewedIds.has(question.id) ? ' reviewed' : ''}`}
                        onClick={() => toggleReviewed(question.id)}
                        type="button"
                      >
                        {reviewedIds.has(question.id) ? <CircleCheck size={15} /> : <Check size={15} />}
                        {reviewedIds.has(question.id) ? 'Reviewed' : 'Mark reviewed'}
                      </button>
                    </div>
                    <details className="answer-details" open={index === 0 && !normalizedQuery}>
                      <summary>
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{ p: ({ children }) => <span className="question-prompt">{children}</span> }}
                        >
                          {question.question}
                        </ReactMarkdown>
                        <span className="reveal-label">Answer <ChevronDown size={16} /></span>
                      </summary>
                      <div className="answer-content">
                          {question.sourceNumber ? (
                            <MarkdownContent content={question.answer} />
                          ) : (
                            <>
                              <div className="answer-heading"><span className="answer-icon"><Lightbulb size={15} /></span><span>MODEL ANSWER</span></div>
                              <p>{question.answer}</p>
                              {question.code && <pre className="answer-code"><code>{question.code}</code></pre>}
                              {question.followUp && <div className="follow-up"><strong>Likely follow-up</strong><p>{question.followUp}</p></div>}
                            </>
                          )}
                      </div>
                    </details>
                  </article>
                ))}
              </div>
            ) : (
              <div className="no-questions"><Search size={20} /><strong>No prompts found</strong><span>Try a different search or review filter.</span></div>
            )}
          </section> : activeProject.modules.length && activeModule?.markdown ? (
            <section className="reference-section" aria-label={activeModule.title}>
              <MarkdownContent content={activeModule.markdown} />
            </section>
          ) : null}

          <footer className="study-footer"><span>FIELDNOTES <i /> {activeProject.name.toUpperCase()}</span><span>{reviewedCount} OF {allQuestions.length} REVIEWED</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App