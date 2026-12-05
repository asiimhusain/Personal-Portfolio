(function () {
    'use strict';

    const projects = [
        {
            id: 'portfolio',
            name: 'Portfolio',
            repo: 'https://github.com/asiimhusain/Personal-Portfolio',
            coverage: 'Local source + project docs',
            source: 'index.html, css/style.css, js/script.js, js/rag-agent.js, README.md',
            nodeGroups: [
                {
                    nodes: [
                        { id: 'visitor', label: 'Portfolio visitor', kind: 'workflow', detail: 'Browses the portfolio, project cards, notes, games, compiler, and career timeline.' },
                        { id: 'contact-user', label: 'Contact request', kind: 'workflow', detail: 'Submits a message through the contact form.' },
                        { id: 'assistant-user', label: 'Assistant question', kind: 'workflow', detail: 'Opens the assistant and asks a question about the portfolio knowledge base.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'portfolio-html', label: 'Portfolio sections', kind: 'component', detail: 'Semantic HTML sections render the hero, about, certificates, services, projects, blog, and footer.' },
                        { id: 'project-cards', label: 'Project catalogue', kind: 'component', detail: 'Project cards link to repositories and deployed project instances.' },
                        { id: 'footer-tools', label: 'Footer tools', kind: 'component', detail: 'Compiler, course notes, games, career timeline, Recruiter Mode, and Architecture entry points.' },
                        { id: 'chat-widget', label: 'RAG chat widget', kind: 'component', detail: 'Floating chat UI displays connectivity, user prompts, answers, and sources.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'site-script', label: 'Site interactions', kind: 'component', detail: 'js/script.js wires navigation, theme, projects, blog, games, compiler, notes, and overlays.' },
                        { id: 'contact-form', label: 'Contact submission', kind: 'component', detail: 'Client-side form submission sends the message to the configured form service.' },
                        { id: 'compiler-client', label: 'Compiler client', kind: 'component', detail: 'Submits code to Judge0 and renders the resulting execution status/output.' },
                        { id: 'assistant-client', label: 'Assistant API client', kind: 'component', detail: 'js/rag-agent.js checks API status, submits questions, and renders answers.' },
                        { id: 'chat-session', label: 'Browser chat session', kind: 'state', detail: 'sessionStorage retains the active RAG conversation ID between page interactions.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'static-host', label: 'Azure Static Web Apps', kind: 'deployment', detail: 'Serves the portfolio website and static assets; deployment is documented in the project README.' },
                        { id: 'web3forms', label: 'Web3Forms', kind: 'integration', detail: 'External contact-form delivery endpoint used by the portfolio.' },
                        { id: 'judge0', label: 'Judge0 CE API', kind: 'integration', detail: 'External code-execution API used by the online compiler.' },
                        { id: 'rag-api', label: 'RAG FastAPI · /api/v1', kind: 'api', detail: 'Azure Container Apps endpoint used for assistant status checks and query requests.' },
                        { id: 'portfolio-fonts', label: 'Google Fonts', kind: 'integration', detail: 'External font stylesheets provide the portfolio typography.' },
                        { id: 'portfolio-ci', label: 'GitHub Actions', kind: 'integration', detail: 'The project README documents GitHub Actions in the static-site deployment workflow.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'rag-pipeline', label: 'RAG query pipeline', kind: 'component', detail: 'Retrieval, optional reranking, answer generation, and source citation pipeline.' },
                        { id: 'rag-ingestion', label: 'Document ingestion', kind: 'component', detail: 'Uploaded PDF, DOCX, and TXT documents are extracted, chunked, embedded, and indexed.' },
                        { id: 'rag-retriever', label: 'Vector search + reranker', kind: 'service', detail: 'Semantic retrieval selects candidates; Jina reranking can refine longer queries.' },
                        { id: 'rag-generator', label: 'Answer generation', kind: 'service', detail: 'The configured chat model generates answers from retrieved documents and recent history.' },
                        { id: 'rag-chroma', label: 'ChromaDB', kind: 'data', detail: 'Persistent local ChromaDB with configured cloud fallback/failover.' },
                        { id: 'rag-chat-db', label: 'SQLite chat history', kind: 'data', detail: 'SQLite WAL database persists chat sessions, messages, and source metadata.' },
                        { id: 'rag-ai-services', label: 'Jina + OpenRouter', kind: 'integration', detail: 'Jina supplies embeddings/reranking; OpenRouter-compatible chat API supplies generation.' }
                    ]
                }
            ],
            edges: [
                ['visitor', 'portfolio-html'], ['visitor', 'project-cards'], ['visitor', 'footer-tools'],
                ['contact-user', 'portfolio-html'], ['assistant-user', 'chat-widget'],
                ['portfolio-html', 'site-script'], ['project-cards', 'site-script'], ['footer-tools', 'site-script'],
                ['contact-user', 'contact-form'], ['contact-form', 'web3forms'], ['contact-form', 'site-script'],
                ['footer-tools', 'compiler-client'], ['footer-tools', 'chat-session'],
                ['compiler-client', 'judge0'], ['chat-widget', 'assistant-client'], ['assistant-client', 'chat-session'],
                ['assistant-client', 'rag-api'], ['static-host', 'portfolio-html'], ['portfolio-html', 'portfolio-fonts'],
                ['portfolio-ci', 'static-host'], ['rag-api', 'rag-pipeline'],
                ['rag-pipeline', 'rag-retriever'], ['rag-pipeline', 'rag-generator'], ['rag-ingestion', 'rag-chroma'],
                ['rag-retriever', 'rag-chroma'], ['rag-retriever', 'rag-ai-services'], ['rag-generator', 'rag-ai-services'],
                ['rag-generator', 'rag-chat-db'], ['rag-pipeline', 'rag-chat-db']
            ],
            workflows: [
                { title: 'Ask the portfolio assistant', steps: [['assistant-user', 'Ask a question'], ['chat-widget', 'Open chat UI'], ['assistant-client', 'Send API request'], ['rag-api', 'Reach FastAPI'], ['rag-retriever', 'Retrieve context'], ['rag-generator', 'Generate answer']] },
                { title: 'Ingest knowledge documents', steps: [['rag-ingestion', 'Upload and extract'], ['rag-chroma', 'Persist vectors'], ['rag-retriever', 'Retrieve relevant chunks'], ['rag-generator', 'Use context in response']] },
                { title: 'Run code in the online compiler', steps: [['visitor', 'Open compiler tool'], ['compiler-client', 'Submit source code'], ['judge0', 'Execute and return result']] }
            ]
        },
        {
            id: 'rag',
            name: 'RAG System',
            repo: 'https://github.com/asiimhusain/RAG-System',
            coverage: 'Local source + project docs',
            source: 'rag/app/main.py, rag/app/api/routes.py, rag/app/core/, README.md',
            nodeGroups: [
                {
                    nodes: [
                        { id: 'rag-ask', label: 'Ask a question', kind: 'workflow', detail: 'Query request carries the text, optional retrieval limits, and optional session ID.', source: 'rag/app/api/schemas.py · QueryRequest' },
                        { id: 'rag-upload', label: 'Upload document', kind: 'workflow', detail: 'User uploads a supported PDF, DOCX, or TXT document for indexing.', source: 'rag/app/api/routes.py · /upload' },
                        { id: 'rag-history-action', label: 'Manage chat history', kind: 'workflow', detail: 'List sessions, inspect messages, rename a session, or delete a session.', source: 'rag/app/api/routes.py · session endpoints' }
                    ]
                },
                {
                    nodes: [
                        { id: 'rag-chat-page', label: 'Chat interface', kind: 'component', detail: 'Chat page presents conversations, citations, status, and streaming responses.', source: 'README.md · frontend/chat.html' },
                        { id: 'rag-docs-page', label: 'Document manager', kind: 'component', detail: 'Document page provides the knowledge ingestion interface.', source: 'README.md · frontend/documents.html' },
                        { id: 'rag-chat-ui', label: 'Chat + voice UI', kind: 'component', detail: 'Frontend JavaScript manages query submission, SSE tokens, voice input/output, and session selection.', source: 'README.md · frontend/js/' },
                        { id: 'rag-client-session', label: 'Session ID', kind: 'state', detail: 'Client may send a session ID; the API creates one for a new conversation.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'rag-fastapi', label: 'FastAPI application', kind: 'api', detail: 'ASGI entrypoint configures CORS, lifespan seed initialization, routers, and static/frontend routes.', source: 'rag/app/main.py' },
                        { id: 'rag-query-routes', label: 'Query + SSE routes', kind: 'api', detail: 'POST /query returns a completed answer; /query/stream emits metadata and answer tokens over SSE.', source: 'rag/app/api/routes.py' },
                        { id: 'rag-upload-route', label: 'Upload route + task', kind: 'api', detail: 'Upload saves the file, extracts preview text, and schedules background indexing.', source: 'rag/app/api/routes.py' },
                        { id: 'rag-session-routes', label: 'Session + status routes', kind: 'api', detail: 'Session endpoints read/update/delete history; status reports engine state and vector count.', source: 'rag/app/api/routes.py' },
                        { id: 'rag-schemas', label: 'Pydantic schemas', kind: 'component', detail: 'Request/response schemas define query fields, session IDs, messages, sources, and status.', source: 'rag/app/api/schemas.py' }
                    ]
                },
                {
                    nodes: [
                        { id: 'rag-doc-processor', label: 'Document processor', kind: 'service', detail: 'Extracts PDF/DOCX/TXT content and splits it into overlapping chunks.', source: 'rag/app/core/document_processor.py' },
                        { id: 'rag-vector-manager', label: 'Vector store manager', kind: 'service', detail: 'Builds Jina embeddings, manages Chroma collections, and switches between local/cloud stores.', source: 'rag/app/core/vector_store.py' },
                        { id: 'rag-retrieve-stage', label: 'Retrieve + rerank', kind: 'service', detail: 'Runs semantic vector search and optionally reranks candidates; short queries skip reranking.', source: 'rag/app/core/retriever.py' },
                        { id: 'rag-answer-stage', label: 'Answer generator', kind: 'service', detail: 'Builds model messages from retrieved context and recent history; supports async and streaming output.', source: 'rag/app/core/generator.py' },
                        { id: 'rag-history-manager', label: 'Chat history manager', kind: 'service', detail: 'Stores sessions, messages, and serialized source references in SQLite.', source: 'rag/app/core/chat_history.py' }
                    ]
                },
                {
                    nodes: [
                        { id: 'rag-jina-embed', label: 'Jina embeddings API', kind: 'integration', detail: 'Embeds documents and queries using configured Jina model; query embeddings use an in-memory LRU cache.', source: 'rag/app/core/vector_store.py' },
                        { id: 'rag-chroma-store', label: 'Chroma local / cloud', kind: 'data', detail: 'Vector data uses local persistent Chroma by default, with configured cloud mode and failover.', source: 'rag/app/core/vector_store.py · rag/app/config.py' },
                        { id: 'rag-jina-rerank', label: 'Jina reranker API', kind: 'integration', detail: 'Cross-encoder reranking refines long-query candidates and falls back to vector results on errors.', source: 'rag/app/core/retriever.py' },
                        { id: 'rag-openrouter', label: 'OpenRouter chat model', kind: 'integration', detail: 'ChatOpenAI-compatible client calls the configured model endpoint for answer generation.', source: 'rag/app/core/generator.py · rag/app/config.py' },
                        { id: 'rag-voice-service', label: 'Edge-TTS / ElevenLabs', kind: 'integration', detail: 'Optional voice synthesis integrations documented for the voice assistant.', source: 'README.md · voice assistant' },
                        { id: 'rag-sqlite', label: 'SQLite · WAL', kind: 'data', detail: 'Persistent sessions/messages database uses WAL mode and cascading message cleanup.', source: 'rag/app/core/chat_history.py' },
                        { id: 'rag-upload-storage', label: 'Persistent uploads + vectors', kind: 'data', detail: 'Upload and database directories are configured for local storage or Azure persistent storage.', source: 'rag/app/config.py · rag/app/main.py' },
                        { id: 'rag-container', label: 'Docker / Azure Container Apps', kind: 'deployment', detail: 'Container deployment serves the API and relies on persistent storage for chat history and local vector data.', source: 'README.md · Dockerfile' }
                    ]
                }
            ],
            edges: [
                ['rag-ask', 'rag-chat-page'], ['rag-history-action', 'rag-chat-page'], ['rag-upload', 'rag-docs-page'],
                ['rag-chat-page', 'rag-chat-ui'], ['rag-docs-page', 'rag-chat-ui'], ['rag-chat-ui', 'rag-client-session'],
                ['rag-chat-ui', 'rag-query-routes'], ['rag-chat-ui', 'rag-upload-route'], ['rag-chat-ui', 'rag-session-routes'],
                ['rag-fastapi', 'rag-query-routes'], ['rag-fastapi', 'rag-upload-route'], ['rag-fastapi', 'rag-session-routes'],
                ['rag-query-routes', 'rag-schemas'], ['rag-upload-route', 'rag-schemas'], ['rag-session-routes', 'rag-schemas'],
                ['rag-query-routes', 'rag-retrieve-stage'], ['rag-query-routes', 'rag-answer-stage'],
                ['rag-upload-route', 'rag-doc-processor'], ['rag-doc-processor', 'rag-vector-manager'],
                ['rag-retrieve-stage', 'rag-vector-manager'], ['rag-retrieve-stage', 'rag-jina-rerank'],
                ['rag-vector-manager', 'rag-jina-embed'], ['rag-vector-manager', 'rag-chroma-store'],
                ['rag-answer-stage', 'rag-openrouter'], ['rag-chat-ui', 'rag-voice-service'],
                ['rag-query-routes', 'rag-history-manager'],
                ['rag-history-manager', 'rag-sqlite'], ['rag-vector-manager', 'rag-upload-storage'],
                ['rag-sqlite', 'rag-upload-storage'], ['rag-fastapi', 'rag-container']
            ],
            workflows: [
                { title: 'Question to cited answer', steps: [['rag-ask', 'Submit query + session'], ['rag-query-routes', 'Validate request'], ['rag-retrieve-stage', 'Search and rerank context'], ['rag-answer-stage', 'Generate answer'], ['rag-history-manager', 'Persist conversation'], ['rag-chat-page', 'Render answer + sources']] },
                { title: 'Document ingestion', steps: [['rag-upload', 'Upload file'], ['rag-upload-route', 'Save + schedule background task'], ['rag-doc-processor', 'Extract and chunk text'], ['rag-vector-manager', 'Embed and index chunks'], ['rag-chroma-store', 'Persist vector records']] },
                { title: 'Conversation lifecycle', steps: [['rag-client-session', 'Reuse or create session ID'], ['rag-session-routes', 'List/read/rename/delete'], ['rag-history-manager', 'Read and write messages'], ['rag-sqlite', 'Persist history with WAL']] }
            ]
        },
        {
            id: 'curehelp',
            name: 'CureHelp+',
            repo: 'https://github.com/asiimhusain/CureHelplus',
            coverage: 'Linked repository README',
            source: 'README.md · project structure, workflows, API surface, and ML modules',
            nodeGroups: [
                {
                    nodes: [
                        { id: 'cure-patient', label: 'Patient / visitor', kind: 'workflow', detail: 'Creates a profile, authenticates, requests risk predictions, and reviews guidance.' },
                        { id: 'cure-clinician', label: 'Admin operator', kind: 'workflow', detail: 'Uses protected admin pages to inspect metrics and manage accounts/patient records.' },
                        { id: 'cure-clinical-data', label: 'Symptoms, reports, X-rays', kind: 'data', detail: 'Inputs include tabular clinical values, CSV/PDF/XLS/XLSX reports, and JPG/JPEG/PNG X-rays.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'cure-templates', label: 'Flask templates + static UI', kind: 'component', detail: 'Browser pages provide profile, prediction, dashboard, consultant, blog, and admin experiences.' },
                        { id: 'cure-profile-form', label: 'Profile + auth screens', kind: 'component', detail: 'Profile creation, OTP verification, sign-in, recovery, OAuth, and profile updates.' },
                        { id: 'cure-health-ui', label: 'Prediction + report UI', kind: 'component', detail: 'Collects disease inputs and X-rays, displays results, and requests PDF exports.' },
                        { id: 'cure-support-ui', label: 'Chat + consultant + admin', kind: 'component', detail: 'Provides dataset-backed chat, provider search, medical blog, and admin dashboards.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'cure-flask', label: 'Flask app + API routes', kind: 'api', detail: 'app.py handles page/API routes and coordinates model inference and user workflows.' },
                        { id: 'cure-auth', label: 'Auth manager', kind: 'service', detail: 'OTP email verification, password reset, session auth, and Google OAuth callbacks.' },
                        { id: 'cure-profile', label: 'Profile manager', kind: 'service', detail: 'Stores, searches, and deletes profiles; supports JSON/PostgreSQL and configured fallback/migration.' },
                        { id: 'cure-report-parser', label: 'Medical report parser', kind: 'service', detail: 'Extracts fields from CSV/PDF/XLS/XLSX reports for profile and prediction workflows.' },
                        { id: 'cure-prediction-routes', label: 'Prediction orchestration', kind: 'service', detail: 'Routes tabular and image inputs to the appropriate model pipeline and records result state.' },
                        { id: 'cure-chat-service', label: 'Rule-based health chatbot', kind: 'service', detail: 'Loads curated health datasets, formats responses, and caches replies with a TTL.' },
                        { id: 'cure-consultants', label: 'Consultant directory', kind: 'service', detail: 'Searches the hospital and doctor catalog for matching providers.' },
                        { id: 'cure-reports', label: 'Guidance + PDF reporting', kind: 'service', detail: 'Builds risk-sensitive recommendations and downloadable reports with risk gauges.' },
                        { id: 'cure-admin', label: 'Admin blueprint', kind: 'component', detail: 'Protected login, dashboard metrics, breakdowns, recent activity, and user/patient actions.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'cure-sklearn', label: 'Scikit-learn risk models', kind: 'model', detail: 'Serialized pipelines handle diabetes, coronary artery disease, and anemia risk/type.' },
                        { id: 'cure-pneumonia', label: 'TensorFlow pneumonia model', kind: 'model', detail: 'Keras model scores uploaded chest X-rays for pneumonia risk.' },
                        { id: 'cure-tb', label: 'PyTorch TB model', kind: 'model', detail: 'PyTorch model scores chest X-rays for tuberculosis risk and confidence band.' },
                        { id: 'cure-bot-data', label: 'Curated chatbot datasets', kind: 'data', detail: 'Disease precaution, symptoms, medical QA, and optional augmented CSV datasets.' },
                        { id: 'cure-patient-state', label: 'Profile + prediction state', kind: 'state', detail: 'Active profile, disease predictions, authenticated history, and dashboard aggregates.' },
                        { id: 'cure-auth-state', label: 'OTP / authenticated state', kind: 'state', detail: 'Authentication transitions from pending email verification to an active user session.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'cure-storage', label: 'JSON / PostgreSQL', kind: 'data', detail: 'Profile persistence uses configured JSON or PostgreSQL storage with runtime fallback options.' },
                        { id: 'cure-uploads', label: 'Reports + profile media', kind: 'data', detail: 'Uploaded reports and profile photos are served through application upload routes.' },
                        { id: 'cure-google-oauth', label: 'Google OAuth', kind: 'integration', detail: 'OAuth start and callback routes enable Google sign-in.' },
                        { id: 'cure-smtp', label: 'SMTP email delivery', kind: 'integration', detail: 'SMTP sends verification OTP and password-recovery messages.' },
                        { id: 'cure-model-files', label: 'Serialized model artifacts', kind: 'data', detail: 'Runtime model files are loaded from models/; chatbot datasets are read from bot_data/.' },
                        { id: 'cure-deploy', label: 'Docker / Azure Container Apps', kind: 'deployment', detail: 'Container image deployment is documented for the Flask service.' }
                    ]
                }
            ],
            edges: [
                ['cure-patient', 'cure-templates'], ['cure-clinician', 'cure-templates'], ['cure-clinical-data', 'cure-health-ui'],
                ['cure-templates', 'cure-profile-form'], ['cure-templates', 'cure-health-ui'], ['cure-templates', 'cure-support-ui'],
                ['cure-profile-form', 'cure-flask'], ['cure-health-ui', 'cure-flask'], ['cure-support-ui', 'cure-flask'],
                ['cure-flask', 'cure-auth'], ['cure-flask', 'cure-profile'], ['cure-flask', 'cure-report-parser'],
                ['cure-flask', 'cure-prediction-routes'], ['cure-flask', 'cure-chat-service'], ['cure-flask', 'cure-consultants'],
                ['cure-flask', 'cure-reports'], ['cure-flask', 'cure-admin'],
                ['cure-profile-form', 'cure-auth'], ['cure-auth', 'cure-google-oauth'], ['cure-auth', 'cure-smtp'],
                ['cure-auth', 'cure-auth-state'], ['cure-auth-state', 'cure-patient-state'], ['cure-auth', 'cure-profile'],
                ['cure-report-parser', 'cure-uploads'], ['cure-report-parser', 'cure-prediction-routes'],
                ['cure-prediction-routes', 'cure-sklearn'], ['cure-prediction-routes', 'cure-pneumonia'],
                ['cure-prediction-routes', 'cure-tb'], ['cure-sklearn', 'cure-model-files'],
                ['cure-pneumonia', 'cure-model-files'], ['cure-tb', 'cure-model-files'],
                ['cure-profile', 'cure-storage'], ['cure-profile', 'cure-patient-state'], ['cure-reports', 'cure-patient-state'],
                ['cure-reports', 'cure-uploads'], ['cure-chat-service', 'cure-bot-data'],
                ['cure-chat-service', 'cure-patient-state'], ['cure-admin', 'cure-storage'],
                ['cure-admin', 'cure-patient-state'], ['cure-flask', 'cure-deploy']
            ],
            workflows: [
                { title: 'Profile and OTP sign-up', steps: [['cure-patient', 'Enter profile and credentials'], ['cure-profile-form', 'Submit registration'], ['cure-auth', 'Send and verify OTP'], ['cure-smtp', 'Deliver verification email'], ['cure-profile', 'Persist profile'], ['cure-patient-state', 'Create active session state']] },
                { title: 'Health prediction and report', steps: [['cure-clinical-data', 'Submit clinical or image data'], ['cure-report-parser', 'Parse uploaded report if provided'], ['cure-prediction-routes', 'Route to disease model'], ['cure-sklearn', 'Run tabular risk model'], ['cure-reports', 'Prepare recommendations and PDF'], ['cure-patient-state', 'Show result in dashboard/history']] },
                { title: 'X-ray screening', steps: [['cure-health-ui', 'Upload chest X-ray'], ['cure-prediction-routes', 'Validate and route image'], ['cure-pneumonia', 'Pneumonia model path'], ['cure-tb', 'TB model path'], ['cure-reports', 'Return risk guidance']] }
            ]
        },
        {
            id: 'intervbot',
            name: 'IntervBot',
            repo: 'https://github.com/asiimhusain/Virtual-Interviewer',
            coverage: 'Linked repository README',
            source: 'README.md, app.py, services/api_service.py, templates/, static/',
            nodeGroups: [
                {
                    nodes: [
                        { id: 'interview-candidate', label: 'Interview candidate', kind: 'workflow', detail: 'Chooses a role/difficulty, answers timed interview questions, and reviews feedback.' },
                        { id: 'quiz-user', label: 'Quiz participant', kind: 'workflow', detail: 'Takes a timed multiple-choice quiz and reviews a score breakdown.' },
                        { id: 'interview-admin', label: 'Admin operator', kind: 'workflow', detail: 'Uses protected account-management and activity views.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'interview-templates', label: 'Flask templates', kind: 'component', detail: 'Landing/start, interview, quiz, dashboard, leaderboard, authentication, and admin pages.' },
                        { id: 'interview-js', label: 'Vanilla JS controllers', kind: 'component', detail: 'Separate client controllers manage start flow, interview, quiz, timers, answer UI, and analytics.' },
                        { id: 'interview-voice', label: 'Speech input + playback', kind: 'integration', detail: 'Browser Web Speech API provides speech recognition and optional text-to-speech playback.' },
                        { id: 'interview-dashboard', label: 'Charts + exports', kind: 'component', detail: 'Dashboard and quiz results provide interactive analytics and optional PDF exports.' },
                        { id: 'interview-active-state', label: 'Active interview state', kind: 'state', detail: 'Role, difficulty, question index, answer, timer, progress, and session TTL govern an active run.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'interview-flask', label: 'Flask routes + app', kind: 'api', detail: 'app.py serves pages and routes for interviews, quizzes, results, profiles, auth, time logs, and admin.' },
                        { id: 'interview-api-service', label: 'AI API service', kind: 'service', detail: 'Builds prompts, calls the configured AI provider, evaluates answers, and handles question data/cache.' },
                        { id: 'interview-auth', label: 'Auth + session controls', kind: 'service', detail: 'Bcrypt auth, OTP, OAuth, password reset, session TTL, and active-session limits.' },
                        { id: 'interview-quiz-data', label: 'Quiz dataset + fallback', kind: 'data', detail: 'questions.json is filtered/deduplicated and is also the client/API fallback when needed.' },
                        { id: 'interview-session-store', label: 'In-memory interview sessions', kind: 'state', detail: 'Interview progress is held in server memory; deployment docs note the scaling/sticky-session constraint.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'interview-question-gen', label: 'Question generation', kind: 'service', detail: 'Generates role- and difficulty-aware questions through OpenRouter prompts.' },
                        { id: 'interview-answer-eval', label: 'Answer evaluation', kind: 'service', detail: 'Returns structured answer feedback and scores; tone uses TextBlob sentiment analysis.' },
                        { id: 'interview-quiz-flow', label: 'Timed quiz flow', kind: 'service', detail: 'Role/difficulty filters, per-question timing, auto-advance, result scoring, and optional export.' },
                        { id: 'interview-analytics', label: 'Results + leaderboard', kind: 'service', detail: 'Aggregates saved results, time logs, difficulty-weighted points, and daily activity.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'interview-db', label: 'PostgreSQL / SQLite', kind: 'data', detail: 'SQLAlchemy stores users, results, profiles, quiz outcomes, and activity; SQLite is supported by configuration.' },
                        { id: 'interview-openrouter', label: 'OpenRouter API', kind: 'integration', detail: 'External model integration for interview question generation and answer evaluation.' },
                        { id: 'interview-smtp-oauth', label: 'SMTP + Google/GitHub OAuth', kind: 'integration', detail: 'Optional identity providers and email delivery support sign-in, OTP, and password recovery.' },
                        { id: 'interview-vercel', label: 'Vercel Python runtime', kind: 'deployment', detail: 'vercel.json routes the Flask application to the Vercel Python runtime.' },
                        { id: 'interview-textblob', label: 'TextBlob sentiment', kind: 'integration', detail: 'TextBlob and NLTK support tone/sentiment analysis of submitted answers.' },
                        { id: 'interview-client-libs', label: 'Chart.js + PDF tools', kind: 'integration', detail: 'Chart.js, jsPDF, and html2canvas power dashboard charts and quiz exports.' }
                    ]
                }
            ],
            edges: [
                ['interview-candidate', 'interview-templates'], ['quiz-user', 'interview-templates'],
                ['interview-admin', 'interview-templates'], ['interview-templates', 'interview-js'],
                ['interview-js', 'interview-voice'], ['interview-js', 'interview-dashboard'],
                ['interview-js', 'interview-active-state'], ['interview-js', 'interview-flask'],
                ['interview-flask', 'interview-api-service'], ['interview-flask', 'interview-auth'],
                ['interview-flask', 'interview-quiz-data'], ['interview-flask', 'interview-session-store'],
                ['interview-api-service', 'interview-question-gen'], ['interview-api-service', 'interview-answer-eval'],
                ['interview-question-gen', 'interview-openrouter'], ['interview-answer-eval', 'interview-openrouter'],
                ['interview-answer-eval', 'interview-analytics'], ['interview-answer-eval', 'interview-db'],
                ['interview-answer-eval', 'interview-textblob'], ['interview-dashboard', 'interview-client-libs'],
                ['interview-quiz-data', 'interview-quiz-flow'], ['interview-quiz-flow', 'interview-dashboard'],
                ['interview-quiz-flow', 'interview-db'], ['interview-session-store', 'interview-active-state'],
                ['interview-auth', 'interview-db'], ['interview-auth', 'interview-smtp-oauth'],
                ['interview-analytics', 'interview-db'], ['interview-flask', 'interview-vercel']
            ],
            workflows: [
                { title: 'AI interview session', steps: [['interview-candidate', 'Choose role + difficulty'], ['interview-flask', 'Start interview and create session'], ['interview-question-gen', 'Generate questions'], ['interview-active-state', 'Run timed question loop'], ['interview-answer-eval', 'Score and analyze answer'], ['interview-analytics', 'Save result for progress']] },
                { title: 'Timed quiz with fallback', steps: [['quiz-user', 'Choose role + difficulty'], ['interview-quiz-data', 'Load and filter questions'], ['interview-quiz-flow', 'Run timer and auto-advance'], ['interview-db', 'Save authenticated result'], ['interview-dashboard', 'Render score and export']] },
                { title: 'Account and progress history', steps: [['interview-auth', 'Authenticate and enforce session'], ['interview-db', 'Persist identity/profile'], ['interview-analytics', 'Aggregate results + time logs'], ['interview-dashboard', 'Render charts and leaderboard']] }
            ]
        },
        {
            id: 'tinyurl',
            name: 'TinyURL',
            repo: 'https://github.com/asiimhusain/URL-Shortener..QR-Gnerator',
            coverage: 'Linked routes + service source',
            source: 'README.md, app/main.py, app/routes/, app/services/url_service.py, app/database.py',
            nodeGroups: [
                {
                    nodes: [
                        { id: 'tiny-shorten-user', label: 'Create short link', kind: 'workflow', detail: 'Submits an original URL to the short-link creation flow.' },
                        { id: 'tiny-expand-user', label: 'Expand short link', kind: 'workflow', detail: 'Submits a short URL or ID to resolve its original destination.' },
                        { id: 'tiny-qr-user', label: 'QR studio / scanner', kind: 'workflow', detail: 'Uses the browser QR studio to generate codes or scan with camera permission.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'tiny-templates', label: 'Responsive templates', kind: 'component', detail: 'Jinja templates serve the landing, unshorten, and QR pages.' },
                        { id: 'tiny-qr-client', label: 'QR generator + scanner', kind: 'component', detail: 'Browser UI provides multi-format QR generation and a camera-based scanner.' },
                        { id: 'tiny-camera', label: 'Camera permission state', kind: 'state', detail: 'Scanner use depends on browser camera access and available device hardware.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'tiny-fastapi', label: 'FastAPI application', kind: 'api', detail: 'App entrypoint configures CORS, static assets, API router, and page router.' },
                        { id: 'tiny-api-routes', label: 'POST /api/shorten', kind: 'api', detail: 'Validates original URL, normalizes it, creates a short ID, persists the mapping, and returns the short URL.' },
                        { id: 'tiny-unshort-route', label: 'POST /api/unshorten', kind: 'api', detail: 'Extracts the short ID and returns the stored destination or a not-found response.' },
                        { id: 'tiny-page-routes', label: 'Page + redirect routes', kind: 'api', detail: 'Serves pages and resolves /{short_id} with a 307 redirect; reserved paths are excluded.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'tiny-normalize', label: 'URL normalization', kind: 'service', detail: 'Trims input, adds https:// when missing, and validates that a network location exists.' },
                        { id: 'tiny-id', label: '6-character ID generator', kind: 'service', detail: 'Generates a collision-checked alphanumeric ID, retrying up to ten times.' },
                        { id: 'tiny-resolve', label: 'Short-ID resolver', kind: 'service', detail: 'Accepts IDs or URLs, looks up supported key spellings, and normalizes the destination scheme.' },
                        { id: 'tiny-redirect', label: 'HTTP 307 redirect', kind: 'workflow', detail: 'Page route redirects a known short ID to its stored destination.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'tiny-mongo', label: 'MongoDB · links', kind: 'data', detail: 'Mongo collection stores originalUrl and shortId mappings.' },
                        { id: 'tiny-fallback-db', label: 'In-memory fallback store', kind: 'state', detail: 'If MongoDB is unset or unavailable, the service uses an in-process fallback collection.' },
                        { id: 'tiny-vercel', label: 'Vercel serverless gateway', kind: 'deployment', detail: 'api/index.py exposes the FastAPI app to the Vercel Python runtime.' }
                    ]
                }
            ],
            edges: [
                ['tiny-shorten-user', 'tiny-templates'], ['tiny-expand-user', 'tiny-templates'], ['tiny-qr-user', 'tiny-qr-client'],
                ['tiny-qr-client', 'tiny-camera'], ['tiny-templates', 'tiny-fastapi'], ['tiny-fastapi', 'tiny-api-routes'],
                ['tiny-fastapi', 'tiny-unshort-route'], ['tiny-fastapi', 'tiny-page-routes'],
                ['tiny-api-routes', 'tiny-normalize'], ['tiny-normalize', 'tiny-id'], ['tiny-id', 'tiny-mongo'],
                ['tiny-api-routes', 'tiny-mongo'], ['tiny-unshort-route', 'tiny-resolve'],
                ['tiny-page-routes', 'tiny-resolve'], ['tiny-resolve', 'tiny-mongo'],
                ['tiny-page-routes', 'tiny-redirect'], ['tiny-resolve', 'tiny-redirect'],
                ['tiny-mongo', 'tiny-fallback-db'], ['tiny-fastapi', 'tiny-vercel']
            ],
            workflows: [
                { title: 'Shorten a URL', steps: [['tiny-shorten-user', 'Enter destination'], ['tiny-api-routes', 'Validate request'], ['tiny-normalize', 'Normalize URL'], ['tiny-id', 'Generate unique short ID'], ['tiny-mongo', 'Store mapping'], ['tiny-templates', 'Return shareable short URL']] },
                { title: 'Resolve a short link', steps: [['tiny-expand-user', 'Submit short URL'], ['tiny-unshort-route', 'Extract ID'], ['tiny-resolve', 'Look up destination'], ['tiny-mongo', 'Read mapping'], ['tiny-redirect', 'Redirect or return destination']] },
                { title: 'Generate or scan a QR code', steps: [['tiny-qr-user', 'Open QR tool'], ['tiny-qr-client', 'Generate code or start camera scan'], ['tiny-camera', 'Grant camera access when scanning']] }
            ]
        },
        {
            id: 'predictrade',
            name: 'PredicTrade',
            repo: 'https://github.com/asiimhusain/Stock-Price-Prediction',
            coverage: 'Linked app.py + README',
            source: 'app.py, stock_data.keras, README.md',
            note: 'The current app.py loads the saved Keras model for predictions. Moving-average plots and the comparison table use generated random demo data, rather than the downloaded stock series.',
            nodeGroups: [
                {
                    nodes: [
                        { id: 'trade-user', label: 'Stock analyst', kind: 'workflow', detail: 'Selects a ticker and date range in the Streamlit sidebar.' },
                        { id: 'trade-selection', label: 'Ticker + date range', kind: 'state', detail: 'Streamlit controls determine the selected symbol and historical download window.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'trade-streamlit', label: 'Streamlit UI', kind: 'component', detail: 'Single Python app renders inputs, price table, charts, and prediction output.' },
                        { id: 'trade-download', label: 'yfinance download', kind: 'integration', detail: 'Downloads historical market data for the selected symbol and date range.' },
                        { id: 'trade-frame', label: 'Pandas / NumPy frames', kind: 'component', detail: 'DataFrame and array transformations prepare the close-price series and model windows.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'trade-split', label: '80 / 20 data split', kind: 'service', detail: 'Splits downloaded close prices into training and test segments.' },
                        { id: 'trade-scale', label: 'MinMax scaling', kind: 'service', detail: 'Fits a MinMaxScaler on the test input with the trailing 100 training days prepended.' },
                        { id: 'trade-windows', label: '100-day sequences', kind: 'service', detail: 'Builds rolling 100-day input windows for the loaded model.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'trade-keras', label: 'Saved Keras model', kind: 'model', detail: 'app.py loads stock_data.keras and calls model.predict() on the prepared windows.' },
                        { id: 'trade-inverse-scale', label: 'Inverse scale predictions', kind: 'service', detail: 'Rescales predicted and actual values using the fitted scaler scale.' },
                        { id: 'trade-plotly', label: 'Plotly prediction chart', kind: 'component', detail: 'Plots predicted and original model-series outputs.' },
                        { id: 'trade-demo-series', label: 'Synthetic MA demo series', kind: 'state', detail: 'Current moving-average charts use generated random values rather than the yfinance series.' },
                        { id: 'trade-demo-table', label: 'Synthetic comparison table', kind: 'state', detail: 'Current comparison rows use generated mock open/close values and computed differences.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'trade-cloud', label: 'Streamlit Community Cloud', kind: 'deployment', detail: 'README identifies Streamlit Cloud as the hosted runtime.' },
                        { id: 'trade-artifact', label: 'stock_data.keras', kind: 'data', detail: 'Saved Keras model artifact loaded at app startup.' }
                    ]
                }
            ],
            edges: [
                ['trade-user', 'trade-streamlit'], ['trade-selection', 'trade-streamlit'], ['trade-streamlit', 'trade-selection'],
                ['trade-streamlit', 'trade-download'], ['trade-download', 'trade-frame'], ['trade-frame', 'trade-split'],
                ['trade-split', 'trade-scale'], ['trade-scale', 'trade-windows'], ['trade-windows', 'trade-keras'],
                ['trade-keras', 'trade-artifact'], ['trade-keras', 'trade-inverse-scale'], ['trade-inverse-scale', 'trade-plotly'],
                ['trade-streamlit', 'trade-plotly'], ['trade-streamlit', 'trade-demo-series'], ['trade-streamlit', 'trade-demo-table'],
                ['trade-demo-series', 'trade-streamlit'], ['trade-demo-table', 'trade-streamlit'], ['trade-cloud', 'trade-streamlit']
            ],
            workflows: [
                { title: 'Current prediction path', steps: [['trade-selection', 'Choose symbol + dates'], ['trade-download', 'Download historical data'], ['trade-split', 'Split close prices'], ['trade-scale', 'Scale test window'], ['trade-windows', 'Build 100-day sequences'], ['trade-keras', 'Run saved model'], ['trade-plotly', 'Render prediction chart']] },
                { title: 'Moving-average demo charts', steps: [['trade-streamlit', 'Render chart section'], ['trade-demo-series', 'Generate random demo series'], ['trade-plotly', 'Plot moving averages']] },
                { title: 'Comparison table', steps: [['trade-streamlit', 'Render comparison section'], ['trade-demo-table', 'Generate mock open/close values'], ['trade-streamlit', 'Display difference and percent-change columns']] }
            ]
        },
        {
            id: 'nexora',
            name: 'Nexora',
            repo: 'https://github.com/asiimhusain/Nexora-Project-Management-',
            coverage: 'Linked architecture + system docs',
            source: 'README.md, ARCHITECTURE.md, SYSTEM_DESIGN.md, DATABASE_DESIGN.md',
            nodeGroups: [
                {
                    nodes: [
                        { id: 'nexora-user', label: 'Workspace user', kind: 'workflow', detail: 'Registers, authenticates, and works within projects where the user is a member.' },
                        { id: 'nexora-owner', label: 'Project owner', kind: 'workflow', detail: 'Creates projects, manages members, project components, and workflow configuration.' },
                        { id: 'nexora-collaboration', label: 'Collaborators', kind: 'workflow', detail: 'Create/update issues, comments, checklists, attachments, links, and notifications under policy.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'nexora-pages', label: 'React Router pages', kind: 'component', detail: 'Login/register, dashboard, project, project-detail, and task-detail screens.' },
                        { id: 'nexora-auth-context', label: 'AuthContext + Layout', kind: 'state', detail: 'Holds the browser auth session and shared navigation state.' },
                        { id: 'nexora-services', label: 'Axios service modules', kind: 'component', detail: 'Frontend service modules centralize API calls.' },
                        { id: 'nexora-workspace-ui', label: 'Boards, backlog, search', kind: 'component', detail: 'Kanban/list and sprint views, My Work, saved filters, global search, and responsive dashboards.' },
                        { id: 'nexora-token', label: 'Browser bearer token', kind: 'state', detail: 'The browser persists the bearer token in localStorage for reload continuity.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'nexora-nginx', label: 'Nginx static host / proxy', kind: 'deployment', detail: 'Serves the built SPA and proxies /api, health, and documentation paths to FastAPI.' },
                        { id: 'nexora-fastapi', label: 'FastAPI route groups', kind: 'api', detail: 'Routes cover auth, projects, tasks, dashboard, search, sprints, filters, and collaboration.' },
                        { id: 'nexora-schemas', label: 'Pydantic schemas', kind: 'component', detail: 'Validates and serializes request/response data at the API boundary.' },
                        { id: 'nexora-dependencies', label: 'Request dependencies', kind: 'service', detail: 'Resolves database sessions and validates bearer JWT plus active server-side session.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'nexora-auth-service', label: 'JWT + Argon2 auth', kind: 'service', detail: 'Hashes passwords, signs expiring JWTs, stores token IDs, and revokes sessions on logout.' },
                        { id: 'nexora-pbac', label: 'Centralized PBAC', kind: 'service', detail: 'Default-deny policy evaluates user, membership, ownership, resource, and proposed action; no RBAC role model.' },
                        { id: 'nexora-project-services', label: 'Project services', kind: 'service', detail: 'Project CRUD, membership, components, activity, and project metrics.' },
                        { id: 'nexora-task-services', label: 'Task + sprint services', kind: 'service', detail: 'Issue CRUD, assignment, search, workflow transitions, sprints, rollover, and burndown.' },
                        { id: 'nexora-collab-services', label: 'Collaboration services', kind: 'service', detail: 'Comments, checklists, attachments, notifications, issue links, saved filters, and My Work.' },
                        { id: 'nexora-orm', label: 'SQLAlchemy models + queries', kind: 'component', detail: 'ORM relationships and application services execute persistence and database-side filtering.' }
                    ]
                },
                {
                    nodes: [
                        { id: 'nexora-pg', label: 'PostgreSQL', kind: 'data', detail: 'Stores users, projects, memberships, tasks, sprints, activity, notifications, filters, and auth sessions.' },
                        { id: 'nexora-entities', label: 'Relational entities', kind: 'data', detail: 'Users, projects, project members, tasks, sprints, links, comments, checklists, attachments, activity, notifications, filters, and auth sessions.' },
                        { id: 'nexora-state', label: 'Issue / sprint states', kind: 'state', detail: 'Issues transition Todo → In Progress → Completed; sprint lifecycle and scope events support rollover and burndown.' },
                        { id: 'nexora-alembic', label: 'Alembic migrations', kind: 'service', detail: 'Versioned schema changes are applied before backend startup.' },
                        { id: 'nexora-compose', label: 'Docker Compose', kind: 'deployment', detail: 'Coordinates PostgreSQL health, FastAPI startup/migrations, and the Nginx/React frontend.' },
                        { id: 'nexora-ci', label: 'GitHub Actions CI', kind: 'integration', detail: 'Repository documents CI workflows for automated checks.' }
                    ]
                }
            ],
            edges: [
                ['nexora-user', 'nexora-pages'], ['nexora-owner', 'nexora-pages'], ['nexora-collaboration', 'nexora-workspace-ui'],
                ['nexora-pages', 'nexora-auth-context'], ['nexora-pages', 'nexora-workspace-ui'],
                ['nexora-auth-context', 'nexora-token'], ['nexora-workspace-ui', 'nexora-services'],
                ['nexora-services', 'nexora-nginx'], ['nexora-nginx', 'nexora-fastapi'],
                ['nexora-fastapi', 'nexora-schemas'], ['nexora-fastapi', 'nexora-dependencies'],
                ['nexora-dependencies', 'nexora-auth-service'], ['nexora-auth-service', 'nexora-pg'],
                ['nexora-fastapi', 'nexora-project-services'], ['nexora-fastapi', 'nexora-task-services'],
                ['nexora-fastapi', 'nexora-collab-services'], ['nexora-project-services', 'nexora-pbac'],
                ['nexora-task-services', 'nexora-pbac'], ['nexora-collab-services', 'nexora-pbac'],
                ['nexora-pbac', 'nexora-orm'], ['nexora-project-services', 'nexora-orm'],
                ['nexora-task-services', 'nexora-orm'], ['nexora-collab-services', 'nexora-orm'],
                ['nexora-orm', 'nexora-pg'], ['nexora-orm', 'nexora-entities'], ['nexora-entities', 'nexora-pg'],
                ['nexora-task-services', 'nexora-state'],
                ['nexora-state', 'nexora-pg'], ['nexora-alembic', 'nexora-pg'],
                ['nexora-compose', 'nexora-nginx'], ['nexora-compose', 'nexora-fastapi'],
                ['nexora-compose', 'nexora-pg'], ['nexora-ci', 'nexora-compose']
            ],
            workflows: [
                { title: 'Authenticate and revoke a session', steps: [['nexora-pages', 'Open login form'], ['nexora-auth-service', 'Verify Argon2 password and issue JWT'], ['nexora-pg', 'Persist token ID + expiry'], ['nexora-dependencies', 'Validate token + active session on protected request'], ['nexora-auth-service', 'Revoke session on logout']] },
                { title: 'Create and complete an issue', steps: [['nexora-workspace-ui', 'Submit issue form'], ['nexora-fastapi', 'Validate API request'], ['nexora-task-services', 'Check issue fields and workflow transition'], ['nexora-pbac', 'Authorize member/editor action'], ['nexora-orm', 'Persist issue changes'], ['nexora-state', 'Update status and activity state']] },
                { title: 'Plan and run a sprint', steps: [['nexora-workspace-ui', 'Plan backlog scope'], ['nexora-task-services', 'Create/start sprint'], ['nexora-pbac', 'Check project membership'], ['nexora-pg', 'Persist sprint scope/events'], ['nexora-state', 'Track active work + rollover'], ['nexora-workspace-ui', 'Render burndown/report']] }
            ]
        }
    ];

    const svgNS = 'http://www.w3.org/2000/svg';
    const elements = {};
    let activeProject = null;
    let activeNodeId = null;
    let activeFilter = 'all';
    let graphPositions = new Map();
    let graphWidth = 0;
    let graphHeight = 0;
    let graphZoom = 1;
    let nodeDrag = null;
    let suppressNodeClickId = null;
    let architecturePreviousTheme = null;
    let systemThemeQuery = null;
    let systemThemeListener = null;

    function byId(id) {
        return document.getElementById(id);
    }

    function applySystemTheme() {
        const theme = systemThemeQuery && systemThemeQuery.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
    }

    function restorePortfolioTheme() {
        let savedTheme = null;
        try {
            savedTheme = localStorage.getItem('theme');
        } catch (error) {
            console.warn('Could not read the saved theme after leaving Architecture Explorer.', error);
        }

        const theme = savedTheme === 'dark' || savedTheme === 'light'
            ? savedTheme
            : systemThemeQuery
                ? (systemThemeQuery.matches ? 'dark' : 'light')
                : architecturePreviousTheme;
        if (theme) document.documentElement.setAttribute('data-theme', theme);
        architecturePreviousTheme = null;
    }

    function setArchitectureMode(enabled) {
        const panel = byId('architecturePanel');
        const trigger = byId('architecture-trigger-btn');
        if (!panel || panel.hidden === !enabled) return;

        if (enabled) {
            architecturePreviousTheme = document.documentElement.getAttribute('data-theme');
            systemThemeQuery = window.matchMedia
                ? window.matchMedia('(prefers-color-scheme: dark)')
                : null;
            applySystemTheme();
            systemThemeListener = applySystemTheme;
            if (systemThemeQuery && systemThemeQuery.addEventListener) {
                systemThemeQuery.addEventListener('change', systemThemeListener);
            } else if (systemThemeQuery && systemThemeQuery.addListener) {
                systemThemeQuery.addListener(systemThemeListener);
            }
            panel.hidden = false;
            document.documentElement.classList.add('architecture-mode');
            document.body.classList.add('architecture-mode');
            if (trigger) trigger.setAttribute('aria-expanded', 'true');
            return;
        }

        panel.hidden = true;
        document.documentElement.classList.remove('architecture-mode');
        document.body.classList.remove('architecture-mode');
        if (systemThemeQuery && systemThemeListener) {
            if (systemThemeQuery.removeEventListener) {
                systemThemeQuery.removeEventListener('change', systemThemeListener);
            } else if (systemThemeQuery.removeListener) {
                systemThemeQuery.removeListener(systemThemeListener);
            }
        }
        systemThemeQuery = null;
        systemThemeListener = null;
        restorePortfolioTheme();
        if (trigger) {
            trigger.setAttribute('aria-expanded', 'false');
            trigger.focus();
        }
    }

    function svgElement(tag, attributes) {
        const element = document.createElementNS(svgNS, tag);
        Object.keys(attributes || {}).forEach((key) => element.setAttribute(key, attributes[key]));
        return element;
    }

    function getAllNodes(project) {
        return project.nodeGroups.flatMap((group) => group.nodes);
    }

    function getFlowLayers(project, nodes) {
        const nodeIds = new Set(nodes.map((node) => node.id));
        const outgoing = new Map(nodes.map((node) => [node.id, []]));
        const incoming = new Map(nodes.map((node) => [node.id, []]));

        project.edges.forEach(([from, to]) => {
            if (!nodeIds.has(from) || !nodeIds.has(to)) return;
            outgoing.get(from).push(to);
            incoming.get(to).push(from);
        });

        let nextIndex = 0;
        const indices = new Map();
        const lowLinks = new Map();
        const stack = [];
        const onStack = new Set();
        const components = [];

        function visit(nodeId) {
            indices.set(nodeId, nextIndex);
            lowLinks.set(nodeId, nextIndex);
            nextIndex += 1;
            stack.push(nodeId);
            onStack.add(nodeId);

            outgoing.get(nodeId).forEach((neighborId) => {
                if (!indices.has(neighborId)) {
                    visit(neighborId);
                    lowLinks.set(nodeId, Math.min(lowLinks.get(nodeId), lowLinks.get(neighborId)));
                } else if (onStack.has(neighborId)) {
                    lowLinks.set(nodeId, Math.min(lowLinks.get(nodeId), indices.get(neighborId)));
                }
            });

            if (lowLinks.get(nodeId) === indices.get(nodeId)) {
                const component = [];
                let memberId;
                do {
                    memberId = stack.pop();
                    onStack.delete(memberId);
                    component.push(memberId);
                } while (memberId !== nodeId);
                components.push(component);
            }
        }

        nodes.forEach((node) => {
            if (!indices.has(node.id)) visit(node.id);
        });

        const componentByNode = new Map();
        components.forEach((component, componentIndex) => {
            component.forEach((nodeId) => componentByNode.set(nodeId, componentIndex));
        });
        const componentEdges = components.map(() => new Set());
        const componentIndegrees = components.map(() => 0);

        project.edges.forEach(([from, to]) => {
            if (!nodeIds.has(from) || !nodeIds.has(to)) return;
            const fromComponent = componentByNode.get(from);
            const toComponent = componentByNode.get(to);
            if (fromComponent === toComponent || componentEdges[fromComponent].has(toComponent)) return;
            componentEdges[fromComponent].add(toComponent);
            componentIndegrees[toComponent] += 1;
        });

        const componentRanks = components.map(() => 0);
        const queue = [];
        componentIndegrees.forEach((indegree, componentIndex) => {
            if (indegree === 0) queue.push(componentIndex);
        });
        for (let queueIndex = 0; queueIndex < queue.length; queueIndex += 1) {
            const componentIndex = queue[queueIndex];
            componentEdges[componentIndex].forEach((nextComponent) => {
                componentRanks[nextComponent] = Math.max(
                    componentRanks[nextComponent],
                    componentRanks[componentIndex] + 1
                );
                componentIndegrees[nextComponent] -= 1;
                if (componentIndegrees[nextComponent] === 0) queue.push(nextComponent);
            });
        }

        const maxRank = Math.max.apply(null, componentRanks);
        const layers = Array.from({ length: maxRank + 1 }, () => []);
        nodes.forEach((node) => {
            layers[componentRanks[componentByNode.get(node.id)]].push(node.id);
        });

        function updateVerticalPositions() {
            const positions = new Map();
            layers.forEach((layer) => {
                layer.forEach((nodeId, index) => {
                    positions.set(nodeId, (index + 1) / (layer.length + 1));
                });
            });
            return positions;
        }

        function sortLayerByConnections(layer, connections, positions) {
            const meanPosition = (nodeId) => {
                const values = connections.get(nodeId)
                    .map((neighborId) => positions.get(neighborId))
                    .filter(Number.isFinite);
                return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
            };

            layer.sort((a, b) => {
                const aMean = meanPosition(a);
                const bMean = meanPosition(b);
                if (aMean === null || bMean === null) return aMean === bMean ? 0 : aMean === null ? 1 : -1;
                return aMean - bMean;
            });
        }

        for (let pass = 0; pass < 4; pass += 1) {
            for (let rank = 1; rank < layers.length; rank += 1) {
                sortLayerByConnections(layers[rank], incoming, updateVerticalPositions());
            }
            for (let rank = layers.length - 2; rank >= 0; rank -= 1) {
                sortLayerByConnections(layers[rank], outgoing, updateVerticalPositions());
            }
        }

        return layers;
    }

    function getNodeKindLabel(kind) {
        const labels = {
            workflow: 'Workflow',
            component: 'Component',
            api: 'API',
            service: 'Service',
            model: 'Model',
            data: 'Data',
            state: 'State',
            integration: 'Integration',
            deployment: 'Deployment'
        };
        return labels[kind] || 'Component';
    }

    function setProject(projectId) {
        const project = projects.find((item) => item.id === projectId);
        if (!project) return;

        activeProject = project;
        activeNodeId = null;
        activeFilter = 'all';
        elements.search.value = '';
        elements.disclaimer.textContent = project.note || '';
        elements.disclaimer.hidden = !project.note;

        document.querySelectorAll('[data-project-id]').forEach((button) => {
            const selected = button.dataset.projectId === project.id;
            button.classList.toggle('is-active', selected);
            if (selected) button.setAttribute('aria-current', 'page');
            else button.removeAttribute('aria-current');
        });

        document.querySelectorAll('.architecture-filter').forEach((button) => {
            const selected = button.dataset.filter === 'all';
            button.classList.toggle('is-active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });

        renderWorkflows(project);
        renderGraph(project);
        clearInspector();
        applyGraphFilters();
    }

    function resetGraphFilters() {
        activeFilter = 'all';
        activeNodeId = null;
        elements.search.value = '';
        document.querySelectorAll('.architecture-filter').forEach((button) => {
            const selected = button.dataset.filter === 'all';
            button.classList.toggle('is-active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
    }

    function clearInspector() {
        elements.inspectorTitle.textContent = 'Select a node';
        elements.nodeKind.textContent = '—';
        elements.nodeDetail.textContent = 'Choose a circle in the diagram to see its implementation role and neighboring components.';
        elements.nodeSource.textContent = `Components are mapped from ${activeProject.coverage.toLowerCase()}.`;
        elements.connections.replaceChildren();
        const empty = document.createElement('span');
        empty.className = 'architecture-empty-note';
        empty.textContent = 'No node selected';
        elements.connections.appendChild(empty);
    }

    function toGraphPoint(clientX, clientY) {
        const transform = elements.graph.getScreenCTM();
        if (!transform) return null;
        const point = elements.graph.createSVGPoint();
        point.x = clientX;
        point.y = clientY;
        return point.matrixTransform(transform.inverse());
    }

    function updateEdgePath(edge) {
        const start = graphPositions.get(edge.dataset.from);
        const end = graphPositions.get(edge.dataset.to);
        if (!start || !end) return;
        const middle = (start.x + end.x) / 2;
        edge.setAttribute('d', `M ${start.x} ${start.y} C ${middle} ${start.y}, ${middle} ${end.y}, ${end.x} ${end.y}`);
    }

    function beginNodeDrag(event, nodeId, group) {
        if (event.button !== 0 || !event.isPrimary || nodeDrag) return;
        const position = graphPositions.get(nodeId);
        const pointer = toGraphPoint(event.clientX, event.clientY);
        if (!position || !pointer) return;

        event.preventDefault();
        suppressNodeClickId = null;
        group.classList.remove('is-entering', 'is-expanding');
        group.style.removeProperty('--animation-delay');
        group.setPointerCapture(event.pointerId);
        nodeDrag = {
            nodeId,
            group,
            pointerId: event.pointerId,
            originX: position.originX,
            originY: position.originY,
            offsetX: pointer.x - position.x,
            offsetY: pointer.y - position.y,
            startClientX: event.clientX,
            startClientY: event.clientY,
            moved: false
        };
    }

    function moveNodeDrag(event) {
        if (!nodeDrag || event.pointerId !== nodeDrag.pointerId) return;
        const pointer = toGraphPoint(event.clientX, event.clientY);
        if (!pointer) return;
        if (!nodeDrag.moved && Math.hypot(
            event.clientX - nodeDrag.startClientX,
            event.clientY - nodeDrag.startClientY
        ) < 3) return;

        nodeDrag.moved = true;
        nodeDrag.group.classList.add('is-dragging');
        const position = graphPositions.get(nodeDrag.nodeId);
        const x = Math.max(12, Math.min(graphWidth - 12, pointer.x - nodeDrag.offsetX));
        const y = Math.max(12, Math.min(graphHeight - 12, pointer.y - nodeDrag.offsetY));
        nodeDrag.group.setAttribute(
            'transform',
            `translate(${x - nodeDrag.originX} ${y - nodeDrag.originY})`
        );
        graphPositions.set(nodeDrag.nodeId, Object.assign({}, position, { x, y }));

        elements.graph.querySelectorAll('.architecture-edge').forEach((edge) => {
            if (edge.dataset.from === nodeDrag.nodeId || edge.dataset.to === nodeDrag.nodeId) {
                updateEdgePath(edge);
            }
        });
    }

    function finishNodeDrag(event) {
        if (!nodeDrag || event.pointerId !== nodeDrag.pointerId) return;
        const { group, moved, nodeId } = nodeDrag;
        group.classList.remove('is-dragging');
        if (moved) {
            suppressNodeClickId = nodeId;
            window.setTimeout(() => {
                if (suppressNodeClickId === nodeId) suppressNodeClickId = null;
            }, 0);
        }
        nodeDrag = null;
    }

    function renderGraph(project) {
        const nodes = getAllNodes(project);
        const layers = getFlowLayers(project, nodes);
        const maxLayerSize = Math.max.apply(null, layers.map((layer) => layer.length));
        const layerGap = 220;
        const left = 140;
        graphWidth = Math.max(1280, left * 2 + (layers.length - 1) * layerGap);
        graphHeight = Math.max(620, maxLayerSize * 42 + 160);
        graphZoom = 1;
        graphPositions = new Map();
        const revealDelays = new Map();

        const svg = elements.graph;
        svg.replaceChildren();
        svg.setAttribute('viewBox', `0 0 ${graphWidth} ${graphHeight}`);
        svg.setAttribute('width', String(graphWidth));
        svg.setAttribute('height', String(graphHeight));
        svg.setAttribute('aria-label', `${project.name} architecture flow`);
        updateGraphSize();

        layers.forEach((layer, layerIndex) => {
            const x = left + layerIndex * layerGap;
            const verticalSpace = graphHeight - 150;
            const step = verticalSpace / layer.length;
            layer.forEach((nodeId, nodeIndex) => {
                const revealDelay = layerIndex * 170 + nodeIndex * 13;
                const y = 90 + step * (nodeIndex + 0.5);
                revealDelays.set(nodeId, revealDelay);
                graphPositions.set(nodeId, {
                    x,
                    y,
                    originX: x,
                    originY: y,
                    layerIndex,
                    revealDelay
                });
            });
        });

        const edgeLayer = svgElement('g', { 'aria-hidden': 'true' });
        project.edges.forEach(([from, to]) => {
            const path = svgElement('path', {
                class: 'architecture-edge is-entering',
                pathLength: '1',
                'data-from': from,
                'data-to': to
            });
            updateEdgePath(path);
            path.style.setProperty('--animation-delay', `${Math.max(revealDelays.get(from), revealDelays.get(to))}ms`);
            edgeLayer.appendChild(path);
        });
        svg.appendChild(edgeLayer);

        const nodeLayer = svgElement('g', {});
        nodes.forEach((node) => {
            const point = graphPositions.get(node.id);
            const group = svgElement('g', {
                class: 'architecture-node is-entering',
                'data-node-id': node.id,
                'data-kind': node.kind,
                tabindex: '0',
                role: 'button',
                'aria-label': `${node.label}, ${getNodeKindLabel(node.kind)}`
            });
            group.style.setProperty('--animation-delay', `${point.revealDelay}ms`);
            const circle = svgElement('circle', {
                cx: String(point.x),
                cy: String(point.y),
                r: '5'
            });
            const textAnchor = point.layerIndex % 2 === 0 ? 'end' : 'start';
            const labelX = point.x + (textAnchor === 'end' ? -11 : 11);
            const text = svgElement('text', {
                x: String(labelX),
                y: String(point.y + 4),
                'text-anchor': textAnchor
            });
            text.textContent = node.label;
            const labelWidth = Math.max(70, node.label.length * 6.4);
            const hitArea = svgElement('rect', {
                x: String(textAnchor === 'end' ? point.x - labelWidth - 16 : point.x - 12),
                y: String(point.y - 13),
                width: String(labelWidth + 28),
                height: '26',
                class: 'architecture-node-hit-area'
            });
            const title = svgElement('title', {});
            title.textContent = `${node.label}: ${node.detail}`;
            group.append(hitArea, circle, text, title);
            group.addEventListener('pointerdown', (event) => beginNodeDrag(event, node.id, group));
            group.addEventListener('click', (event) => {
                if (suppressNodeClickId === node.id) {
                    suppressNodeClickId = null;
                    event.preventDefault();
                    return;
                }
                selectNode(node.id);
            });
            group.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    selectNode(node.id);
                }
            });
            nodeLayer.appendChild(group);
        });
        svg.appendChild(nodeLayer);
        elements.viewport.scrollLeft = 0;
        elements.viewport.scrollTop = 0;
        applyGraphFilters();
        elements.zoomValue.textContent = '100%';
    }

    function updateGraphSize() {
        elements.graph.style.width = `${Math.round(graphWidth * graphZoom)}px`;
        elements.graph.style.height = `${Math.round(graphHeight * graphZoom)}px`;
    }

    function setZoom(nextZoom, fit) {
        const oldZoom = graphZoom;
        graphZoom = Math.min(1.7, Math.max(0.1, nextZoom));
        const ratio = graphZoom / oldZoom;
        const centerX = elements.viewport.scrollLeft + elements.viewport.clientWidth / 2;
        const centerY = elements.viewport.scrollTop + elements.viewport.clientHeight / 2;
        updateGraphSize();
        elements.zoomValue.textContent = `${Math.round(graphZoom * 100)}%`;
        if (fit) {
            elements.viewport.scrollLeft = 0;
            elements.viewport.scrollTop = 0;
        } else {
            elements.viewport.scrollLeft = Math.max(0, centerX * ratio - elements.viewport.clientWidth / 2);
            elements.viewport.scrollTop = Math.max(0, centerY * ratio - elements.viewport.clientHeight / 2);
        }
    }

    function getRelatedNodeIds(nodeId) {
        const related = new Set([nodeId]);
        activeProject.edges.forEach(([from, to]) => {
            if (from === nodeId) related.add(to);
            if (to === nodeId) related.add(from);
        });
        return related;
    }

    function animateConnectionExpansion(nodeId) {
        const connectedIds = getRelatedNodeIds(nodeId);
        connectedIds.delete(nodeId);
        const targets = [
            ...Array.from(elements.graph.querySelectorAll('.architecture-node'))
                .filter((group) => connectedIds.has(group.dataset.nodeId)),
            ...Array.from(elements.graph.querySelectorAll('.architecture-edge'))
                .filter((edge) => edge.dataset.from === nodeId || edge.dataset.to === nodeId)
        ];

        targets.forEach((element, index) => {
            element.classList.remove('is-entering', 'is-expanding');
            element.style.setProperty('--animation-delay', `${index * 24}ms`);
        });
        void elements.graph.getBoundingClientRect();
        targets.forEach((element) => element.classList.add('is-expanding'));
    }

    function selectNode(nodeId, scrollIntoView) {
        const node = getAllNodes(activeProject).find((item) => item.id === nodeId);
        if (!node) return;
        activeNodeId = nodeId;
        elements.inspectorTitle.textContent = node.label;
        elements.nodeKind.textContent = getNodeKindLabel(node.kind);
        elements.nodeDetail.textContent = node.detail;
        elements.nodeSource.replaceChildren();
        const sourceText = document.createElement('span');
        sourceText.textContent = `Based on ${node.source || activeProject.source}. `;
        const sourceLink = document.createElement('a');
        sourceLink.href = activeProject.repo;
        sourceLink.target = '_blank';
        sourceLink.rel = 'noopener noreferrer';
        sourceLink.textContent = 'Open repository';
        elements.nodeSource.append(sourceText, sourceLink);

        const connected = Array.from(getRelatedNodeIds(nodeId)).filter((id) => id !== nodeId);
        elements.connections.replaceChildren();
        if (connected.length === 0) {
            const empty = document.createElement('span');
            empty.className = 'architecture-empty-note';
            empty.textContent = 'No direct connections are mapped.';
            elements.connections.appendChild(empty);
        } else {
            const allNodes = getAllNodes(activeProject);
            connected.forEach((id) => {
                const match = allNodes.find((item) => item.id === id);
                if (!match) return;
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'architecture-connection-button';
                button.textContent = match.label;
                button.addEventListener('click', () => {
                    resetGraphFilters();
                    selectNode(id, true);
                });
                elements.connections.appendChild(button);
            });
        }
        applyGraphFilters();
        animateConnectionExpansion(nodeId);
        if (scrollIntoView) {
            const point = graphPositions.get(nodeId);
            if (point) {
                elements.viewport.scrollLeft = Math.max(0, point.x * graphZoom - elements.viewport.clientWidth / 2);
                elements.viewport.scrollTop = Math.max(0, point.y * graphZoom - elements.viewport.clientHeight / 2);
            }
        }
    }

    function matchesFilter(node) {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'state') return node.kind === 'state' || node.kind === 'data';
        if (activeFilter === 'integration') return node.kind === 'integration' || node.kind === 'deployment';
        if (activeFilter === 'component') return ['component', 'api', 'service', 'model'].includes(node.kind);
        return node.kind === activeFilter;
    }

    function applyGraphFilters() {
        if (!activeProject) return;
        const query = elements.search.value.trim().toLowerCase();
        const allNodes = getAllNodes(activeProject);
        const allowed = new Set(allNodes.filter((node) => {
            const text = `${node.label} ${node.detail} ${node.source || ''}`.toLowerCase();
            return matchesFilter(node) && (!query || text.includes(query));
        }).map((node) => node.id));
        const focus = activeNodeId ? getRelatedNodeIds(activeNodeId) : allowed;
        const filtered = Boolean(query) || activeFilter !== 'all';

        elements.graph.querySelectorAll('.architecture-node').forEach((group) => {
            const id = group.dataset.nodeId;
            const selected = id === activeNodeId;
            const connected = Boolean(activeNodeId && focus.has(id) && !selected);
            const visible = filtered ? allowed.has(id) : true;
            const dim = filtered ? !allowed.has(id) : activeNodeId ? !focus.has(id) : false;
            group.classList.toggle('is-selected', selected);
            group.classList.toggle('is-connected', connected);
            group.classList.toggle('is-dimmed', dim);
            group.setAttribute('aria-pressed', String(selected));
            if (!visible && query) group.setAttribute('aria-hidden', 'true');
            else group.removeAttribute('aria-hidden');
        });

        elements.graph.querySelectorAll('.architecture-edge').forEach((edge) => {
            const from = edge.dataset.from;
            const to = edge.dataset.to;
            const highlighted = Boolean(activeNodeId && (from === activeNodeId || to === activeNodeId));
            const dim = filtered
                ? !allowed.has(from) || !allowed.has(to)
                : activeNodeId && !highlighted;
            edge.classList.toggle('is-highlighted', highlighted);
            edge.classList.toggle('is-dimmed', Boolean(dim));
        });
        const noMatches = allowed.size === 0;
        elements.caption.textContent = noMatches
            ? 'No components match this search. Try another term or select All elements.'
            : '';
        elements.caption.hidden = !noMatches;
    }

    function renderWorkflows(project) {
        elements.workflows.replaceChildren();
        project.workflows.forEach((workflow) => {
            const article = document.createElement('article');
            article.className = 'architecture-workflow-card';
            const title = document.createElement('h3');
            title.textContent = workflow.title;
            const list = document.createElement('ol');
            workflow.steps.forEach(([nodeId, label]) => {
                const item = document.createElement('li');
                item.className = 'architecture-workflow-step';
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = label;
                button.addEventListener('click', () => {
                    resetGraphFilters();
                    selectNode(nodeId, true);
                });
                item.appendChild(button);
                list.appendChild(item);
            });
            article.append(title, list);
            elements.workflows.appendChild(article);
        });
    }

    function initialize() {
        elements.disclaimer = byId('architecture-disclaimer');
        elements.search = byId('architecture-search');
        elements.graph = byId('architecture-graph');
        elements.viewport = byId('architecture-graph-viewport');
        elements.zoomValue = byId('architecture-zoom-value');
        elements.inspectorTitle = byId('architecture-inspector-heading');
        elements.nodeKind = byId('architecture-node-kind');
        elements.nodeDetail = byId('architecture-node-detail');
        elements.nodeSource = byId('architecture-node-source');
        elements.connections = byId('architecture-connections');
        elements.workflows = byId('architecture-workflow-list');
        elements.caption = byId('architecture-graph-caption');

        if (Object.values(elements).some((element) => !element)) {
            console.error('Architecture Explorer could not initialize because a required page element is missing.');
            return;
        }

        const architectureTrigger = byId('architecture-trigger-btn');
        const architectureExit = byId('architecture-exit');
        if (architectureTrigger && architectureExit) {
            architectureTrigger.addEventListener('click', (event) => {
                event.preventDefault();
                setArchitectureMode(true);
            });
            architectureExit.addEventListener('click', (event) => {
                event.preventDefault();
                setArchitectureMode(false);
            });
        }

        elements.graph.addEventListener('pointermove', moveNodeDrag);
        elements.graph.addEventListener('pointerup', finishNodeDrag);
        elements.graph.addEventListener('pointercancel', finishNodeDrag);

        elements.graph.addEventListener('animationend', (event) => {
            const element = event.target;
            if (event.animationName === 'architecture-node-reveal') element.classList.remove('is-entering');
            if (event.animationName === 'architecture-node-expand') element.classList.remove('is-expanding');
            if (event.animationName === 'architecture-edge-draw') {
                element.classList.remove('is-entering', 'is-expanding');
            }
            if (!element.classList.contains('is-entering') && !element.classList.contains('is-expanding')) {
                element.style.removeProperty('--animation-delay');
            }
        });

        document.querySelectorAll('[data-project-id]').forEach((button) => {
            button.addEventListener('click', () => setProject(button.dataset.projectId));
        });
        document.querySelectorAll('.architecture-filter').forEach((button) => {
            button.addEventListener('click', () => {
                activeFilter = button.dataset.filter;
                activeNodeId = null;
                clearInspector();
                document.querySelectorAll('.architecture-filter').forEach((item) => {
                    const selected = item === button;
                    item.classList.toggle('is-active', selected);
                    item.setAttribute('aria-pressed', String(selected));
                });
                applyGraphFilters();
            });
        });
        elements.search.addEventListener('input', () => {
            activeNodeId = null;
            clearInspector();
            applyGraphFilters();
        });
        byId('architecture-zoom-in').addEventListener('click', () => setZoom(graphZoom + 0.15));
        byId('architecture-zoom-out').addEventListener('click', () => setZoom(graphZoom - 0.15));
        byId('architecture-fit').addEventListener('click', () => {
            const fitScale = Math.min(1, elements.viewport.clientWidth / graphWidth, elements.viewport.clientHeight / graphHeight);
            setZoom(fitScale, true);
        });
        elements.viewport.addEventListener('wheel', (event) => {
            if (!event.ctrlKey) return;
            event.preventDefault();
            setZoom(graphZoom + (event.deltaY < 0 ? 0.1 : -0.1));
        }, { passive: false });

        let dragStart = null;
        elements.viewport.addEventListener('pointerdown', (event) => {
            if (event.button !== 0 || event.target.closest('.architecture-node')) return;
            dragStart = {
                x: event.clientX,
                y: event.clientY,
                left: elements.viewport.scrollLeft,
                top: elements.viewport.scrollTop,
                pointerId: event.pointerId
            };
            elements.viewport.classList.add('is-dragging');
            elements.viewport.setPointerCapture(event.pointerId);
        });
        elements.viewport.addEventListener('pointermove', (event) => {
            if (!dragStart) return;
            elements.viewport.scrollLeft = dragStart.left - (event.clientX - dragStart.x);
            elements.viewport.scrollTop = dragStart.top - (event.clientY - dragStart.y);
        });
        const finishDrag = () => {
            dragStart = null;
            elements.viewport.classList.remove('is-dragging');
        };
        elements.viewport.addEventListener('pointerup', finishDrag);
        elements.viewport.addEventListener('pointercancel', finishDrag);
        elements.viewport.addEventListener('lostpointercapture', finishDrag);

        setProject('portfolio');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize, { once: true });
    } else {
        initialize();
    }
})();
