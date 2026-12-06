import { sourceQnaModules } from './sourceQna'

export interface InterviewQuestion {
  id: string
  question: string
  answer: string
  followUp: string
  code?: string
  sourceNumber?: number
}

export interface InterviewModule {
  id: string
  title: string
  summary: string
  questions: InterviewQuestion[]
  markdown?: string
  leadMarkdown?: string
}

export interface InterviewProject {
  id: string
  name: string
  description: string
  modules: InterviewModule[]
}

export const interviewModules: InterviewModule[] = [
  {
    id: 'architecture',
    title: 'Architecture & tenancy',
    summary: 'Explain the platform boundary-by-boundary, from a user story in the UI to reviewed automation and a pull request.',
    questions: [
      {
        id: 'architecture-1',
        question: 'Walk me through the platform from a user story to an automation pull request.',
        answer: 'A tester or business analyst starts in the Angular app and authenticates with Entra ID. The FastAPI orchestrator validates the user token and coordinates a LangGraph workflow. It calls separate agents for work-item analysis, similar-item search, knowledge retrieval, test generation, and automation generation. The Data API owns SQL access and durable state. A tester reviews the cases, an engineer reviews the scripts, and publishing to GitHub is a separate, human-triggered operation.',
        followUp: 'Be ready to draw the trust boundaries and identify which service owns each decision.',
      },
      {
        id: 'architecture-2',
        question: 'Why split the orchestrator, agents, and Data API into separate services?',
        answer: 'The orchestrator owns workflow coordination, agents encapsulate domain-specific AI or retrieval work, and the Data API is the only runtime service that talks directly to SQL. That separation gives us clearer contracts, independent scaling and deployment, and one place to apply database pooling, retries, and access controls. It also makes it easier to test orchestration with mocked agent and data boundaries.',
        followUp: 'What operational cost does the extra service boundary introduce?',
      },
      {
        id: 'architecture-3',
        question: 'How does the tower model support multiple business units?',
        answer: 'A tower is the tenant-like business-unit slice. Requests carry the tower and project context, and tower-specific configuration, prompts, and search indexes scope the work. The platform also has a global knowledge index for shared material. I would describe this as application-level isolation and then explain the concrete authorization and index-selection checks that apply to the caller’s tower.',
        followUp: 'How would you test that one tower cannot retrieve another tower’s private content?',
      },
    ],
  },
  {
    id: 'workflow',
    title: 'Orchestration & HITL',
    summary: 'Describe the LangGraph state machine, conditional review gates, parallel context gathering, and durable resume behavior.',
    questions: [
      {
        id: 'workflow-1',
        question: 'Why use LangGraph for this workflow instead of a chain of API calls?',
        answer: 'The workflow is stateful and can pause for a human for hours or days, branch on quality checks, and loop when a tester asks for regeneration. LangGraph gives us an explicit graph, conditional routing, and interrupt/resume semantics. Its checkpointer abstraction lets the workflow continue from saved state rather than trying to keep one HTTP request alive for the whole process.',
        followUp: 'Which parts of the workflow would you keep outside the graph, and why?',
      },
      {
        id: 'workflow-2',
        question: 'What happens in a normal run, and where can the flow branch?',
        answer: 'The first agent fetches and assesses the ADO story and its acceptance criteria. If the criteria are missing, vague, or low-confidence, the graph pauses for a business analyst. Otherwise, or after approval, ADO similarity search and knowledge retrieval run in parallel. Test cases are generated and reviewed; rejection can route back through a bounded regeneration loop. Once accepted, automation is generated. The engineer publishes it through a separate API call, after which results are saved.',
        followUp: 'Why is engineer publishing not simply another automatic graph node?',
      },
      {
        id: 'workflow-3',
        question: 'How do you make a human approval gate durable?',
        answer: 'At a gate, the graph interrupts and persists its state and checkpoint data through a custom Data API-backed checkpointer. The decision is stored with the run, and a later request resumes the graph with the decision and any edits. That supports process restarts and long review delays. Gate expiry and maximum regeneration counts also prevent a run from waiting or looping forever.',
        followUp: 'What consistency problem would you watch for if two reviewers act on the same gate?',
      },
    ],
  },
  {
    id: 'agents',
    title: 'Agents & test quality',
    summary: 'Show how acceptance-criteria analysis, structured generation, traceability, validation, and reviewer feedback fit together.',
    questions: [
      {
        id: 'agents-1',
        question: 'How does the acceptance-criteria analysis agent decide whether a story is ready?',
        answer: 'It fetches the work item, parses the acceptance criteria, classifies them with deterministic rules, and uses an LLM to enrich them into a structured representation. A confidence score considers qualities such as specificity, testability, and completeness. The orchestrator uses that result to decide whether a business analyst should review or improve the criteria before test generation proceeds.',
        followUp: 'How would you evaluate whether the confidence score is calibrated?',
      },
      {
        id: 'agents-2',
        question: 'How do you reduce unsupported or incomplete generated test cases?',
        answer: 'We provide the generator with acceptance criteria plus retrieved ADO examples and knowledge-base context. The output is constrained to a structured format, linked back to criteria, and checked for coverage; missing coverage can trigger a repair pass. Duplicate detection uses embeddings with a lexical fallback. An optional golden-dataset validation layer judges output, and a tester remains the final quality gate.',
        followUp: 'Which checks are deterministic, and which still depend on a model judgment?',
      },
      {
        id: 'agents-3',
        question: 'How does tester feedback affect generation without allowing an infinite loop?',
        answer: 'The tester can approve, approve with edits, reject selected cases for regeneration, reject all for regeneration, or close the run. The decision and edited content are persisted, then the graph routes back to test generation when appropriate. Regeneration is bounded by a configured maximum, and different prompt variants can be selected for ordinary regeneration versus golden-dataset feedback.',
        followUp: 'What information should be included in the audit record for a regeneration?',
      },
    ],
  },
  {
    id: 'retrieval',
    title: 'Search & knowledge grounding',
    summary: 'Distinguish historical ADO similarity from curated knowledge RAG, and explain how ranking and freshness are managed.',
    questions: [
      {
        id: 'retrieval-1',
        question: 'How does the ADO hybrid-search agent find useful examples?',
        answer: 'It indexes work items and test cases per tower and supports delta updates as well as a full reseed. At query time it combines BM25 keyword matching, vector similarity, and semantic ranking with a blended score, applies thresholds, and categorizes results such as similar stories, test cases, and defect patterns. This gives the generator concrete historical examples while limiting weak matches.',
        followUp: 'How would you tune the blend and threshold for a new tower with little history?',
      },
      {
        id: 'retrieval-2',
        question: 'Describe the knowledge-base RAG retrieval and reranking path.',
        answer: 'Content comes from sources such as GitHub, SharePoint, and approved uploads or URLs. The ingestion path chunks content with source-appropriate rules and indexes it by tower, with a global index for shared material. Retrieval combines hybrid search with reciprocal-rank fusion, reranks a candidate set with an LLM, preserves document-type diversity, and enforces a hard token budget. If reranking is unavailable, it falls back to the fused ranking.',
        followUp: 'What quality signals would tell you that retrieval is getting worse?',
      },
      {
        id: 'retrieval-3',
        question: 'Why keep ADO search and knowledge-base RAG as distinct capabilities?',
        answer: 'They answer related but different questions. ADO search finds comparable delivery artifacts such as stories, test cases, and defect patterns. The knowledge base supplies broader engineering and business guidance from documents and source repositories. Keeping their indexes, ingestion schedules, and result categories distinct makes relevance, freshness, and access rules easier to reason about; the orchestrator can then combine both contexts for generation.',
        followUp: 'How would you prevent stale documentation from outweighing current work-item evidence?',
      },
    ],
  },
  {
    id: 'data-security',
    title: 'Data, identity & security',
    summary: 'Cover the SQL ownership boundary, authentication versus authorization, managed identities, secrets, and AI input safeguards.',
    questions: [
      {
        id: 'data-security-1',
        question: 'How is authentication separated from authorization in the platform?',
        answer: 'The orchestrator validates the Entra-issued JWT, including signature, issuer, audience, and expiry. That proves the caller’s identity and token scope; it does not by itself decide the user’s business permissions. Persona and tower access are looked up through the Data API and its user-persona records. Routes then apply role-specific authorization for tasks such as tester review, engineering publish, or administration.',
        followUp: 'What should happen if the identity service is available but the persona lookup fails?',
      },
      {
        id: 'data-security-2',
        question: 'How are credentials handled across local development and Azure?',
        answer: 'In Azure, managed identity is preferred for services such as SQL, Key Vault, storage, search, and model access. Local development uses developer credentials through the default credential chain. External credentials such as an ADO PAT or GitHub App key are kept in Key Vault rather than browser configuration or source control. The Data API’s service key is compared in constant time, though a stronger workload identity boundary is a useful direction for the remaining agent-to-agent calls.',
        followUp: 'Which service-to-service calls still need a stronger inbound-authentication story?',
      },
      {
        id: 'data-security-3',
        question: 'What defenses address prompt injection and personally identifiable information?',
        answer: 'The design uses Prompt Shield checks on untrusted content, AI Language detection and masking for PII, and a PII detection log for traceability. Those controls should be applied at ingestion and before relevant model calls, with explicit boundaries between instructions and retrieved data. We also keep secrets out of prompts and browser configuration, restrict CORS, and disable interactive API documentation in production.',
        followUp: 'How would you test that masking still preserves enough context for useful generation?',
      },
    ],
  },
  {
    id: 'automation',
    title: 'Automation & GitHub delivery',
    summary: 'Explain how generated scripts use repository context, how output is validated, and why publishing is a separate human action.',
    questions: [
      {
        id: 'automation-1',
        question: 'How does the automation agent generate scripts that fit an existing repository?',
        answer: 'The agent uses repository tools to inspect relevant files and conventions, then produces structured output validated against a Pydantic model. It creates a bounded set of scripts, generally one per test case, and can reuse a cached repository briefing to avoid repeating broad exploration. Syntax or AST validation catches invalid code before it reaches an engineer, with a review-and-revise pass for detected problems.',
        followUp: 'What repository access should the agent have, and how would you limit it?',
      },
      {
        id: 'automation-2',
        question: 'Why is opening a GitHub pull request not automatic after script generation?',
        answer: 'Generated code is a proposal, not an approved change. Separating generation from publishing gives an engineer a clear review gate to inspect the scripts, repository conventions, and test coverage before any branch or pull request is created. The publish endpoint can then use a narrowly scoped GitHub App installation token, record the resulting PR, and report its status without giving the model an unreviewed write path.',
        followUp: 'What should be captured to make a generated pull request auditable?',
      },
      {
        id: 'automation-3',
        question: 'What are the limits of AST and syntax validation for generated code?',
        answer: 'They can catch malformed syntax and some structural issues, but they do not prove that a script uses the right assertions, handles test data correctly, or passes in the target environment. That is why validation is layered: acceptance-criteria traceability and case review happen earlier, static checks run before handoff, and an engineer reviews the final change. Running the code in a controlled test environment would provide stronger evidence.',
        followUp: 'What isolated execution strategy would you use to test a generated script safely?',
      },
    ],
  },
  {
    id: 'frontend',
    title: 'Angular experience',
    summary: 'Describe the persona-based UI, layered state and API access, authentication, and authenticated server-sent events.',
    questions: [
      {
        id: 'frontend-1',
        question: 'How is the Angular UI structured so feature pages remain maintainable?',
        answer: 'The UI uses standalone Angular components and lazy-loaded persona shells. A page component delegates orchestration to a page-scoped facade, which uses a feature repository to normalize backend contracts before calling core HTTP services. Pure domain rules stay out of components. Signals hold view state, while small validated persistence helpers are used for session state and query parameters when appropriate.',
        followUp: 'Why normalize nullable API fields in repositories instead of scattering checks through templates?',
      },
      {
        id: 'frontend-2',
        question: 'How do route guards and the API interceptor work together?',
        answer: 'MSAL handles sign-in and token acquisition. An authentication guard protects signed-in routes, and a persona guard checks the user’s application role for the selected shell. The MSAL interceptor attaches a bearer token only to configured API URLs and scopes, rather than to every outgoing request. The server still enforces authorization; client-side guards improve navigation but are not a security boundary.',
        followUp: 'Why is a client-side persona check never sufficient authorization?',
      },
      {
        id: 'frontend-3',
        question: 'Why use authenticated fetch for SSE instead of the browser EventSource API?',
        answer: 'The stream endpoint requires an Entra bearer token, while the native EventSource interface does not provide a way to set arbitrary authorization headers. An authenticated fetch stream can send the token and gives the application control over reconnection, timeouts, and a bounded event buffer. The UI still needs a fallback such as checking persisted run state if a connection drops or an event is missed.',
        followUp: 'How do you avoid showing stale progress after reconnecting?',
      },
    ],
  },
  {
    id: 'azure-delivery',
    title: 'Azure & CI/CD',
    summary: 'Walk through environment promotion, runtime configuration, managed identity, deployment order, and operational checks.',
    questions: [
      {
        id: 'azure-delivery-1',
        question: 'How do you promote the Angular UI across environments without rebuilding it?',
        answer: 'The UI is built once with environment placeholders, then the release process replaces approved configuration values in the built artifact for each environment. That keeps the application code artifact consistent across development, test, and production while allowing API URLs and Entra client settings to vary. The replacement values must be non-secret browser configuration; credentials remain server-side or in Key Vault.',
        followUp: 'What validation would you add to catch a failed or partial token replacement?',
      },
      {
        id: 'azure-delivery-2',
        question: 'What is the deployment order when a backend contract changes?',
        answer: 'Deploy the Data API first, then the orchestrator, and finally the UI. The Data API contract must be available before the orchestrator calls it, and the UI should not depend on routes or response fields that are not yet deployed. Backward-compatible changes and health checks reduce risk during the transition; if compatibility cannot be maintained, the rollout needs an explicit coordinated strategy.',
        followUp: 'How would you roll back if the UI release exposed an incompatible API assumption?',
      },
      {
        id: 'azure-delivery-3',
        question: 'How do the Python services authenticate to Azure resources after deployment?',
        answer: 'The App Services use managed identities for supported Azure resources, with role assignments granting only the required access. Local development uses a developer credential chain instead. Pipeline variable groups provide environment-specific deployment metadata, while secrets are sourced from Key Vault rather than committed files. Health checks after deployment confirm the service is responding, but they should be paired with dependency and authorization checks.',
        followUp: 'How would you confirm that the deployed identity has only the required permissions?',
      },
    ],
  },
  {
    id: 'reliability',
    title: 'Reliability & trade-offs',
    summary: 'Use real lessons from the project: scale-out event delivery, model reliability, observability, and cost/latency choices.',
    questions: [
      {
        id: 'reliability-1',
        question: 'What happens to SSE updates when the orchestrator scales across workers or instances?',
        answer: 'An in-process queue only exists in one worker. If a reconnecting client lands on another worker or instance, that process may not have the event, so updates can be missed. Sticky sessions can reduce the symptom but do not provide durable delivery. A shared broker such as Service Bus, Redis pub/sub, or Web PubSub is a stronger design, with persisted run state polling as a recovery path.',
        followUp: 'Which delivery guarantees does the UI actually need: every event, or the latest durable state?',
      },
      {
        id: 'reliability-2',
        question: 'How do you improve reliability when LLM output must match a strict contract?',
        answer: 'We request structured JSON output, validate it with Pydantic, and retry with a clearer format instruction when parsing fails. The generation path includes deployment fallback and domain-specific repair such as acceptance-criteria coverage checks. For code, syntax or AST validation adds another deterministic check. We still treat validation as layered evidence rather than assuming valid JSON means a correct answer.',
        followUp: 'How do you prevent retries from increasing latency and cost without limit?',
      },
      {
        id: 'reliability-3',
        question: 'How do you observe a run that crosses multiple services and AI agents?',
        answer: 'A trace or run identifier is propagated across orchestrator and agent calls, with OpenTelemetry sent to Application Insights. Operational records include pipeline state, durable gate decisions, audit events, and KPI metrics; selected agents also expose Prometheus metrics. That combination helps correlate latency and errors with a specific workflow, while avoiding the assumption that logs alone explain a long-running run.',
        followUp: 'Which identifiers and user data should be excluded or redacted from telemetry?',
      },
    ],
  },
]

export const interviewProjects: InterviewProject[] = [
  {
    id: 'tcoe-agentic-ai',
    name: 'TCOE Agentic AI Platform',
    description: 'Multi-agent test-generation platform with human review gates.',
    modules: interviewModules,
  },
  {
    id: 'ai-qnas',
    name: 'Agentic AI QnAs',
    description: 'AI Agent Developer – Senior Associate | 9 December 2026 | 45-minute interview.',
    modules: sourceQnaModules,
  },
]