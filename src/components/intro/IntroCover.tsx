/**
 * Full-screen intro cover (REFERENCE_ANALYSIS §9-I reinterpreted, DESIGN_SPEC §10.4).
 * One illustration + short copy. It is a <div>, not a <section>: the page keeps exactly six sections and one h1,
 * and the cover copy only repeats the hero. HomeEnhancement pins and scrubs it; without JS it is a static first screen.
 */
const nodes = [
    { id: 'client', x: 230, y: 250 }, { id: 'api', x: 480, y: 160 }, { id: 'auth', x: 300, y: 430 }, { id: 'db', x: 140, y: 590 },
    { id: 'cache', x: 800, y: 96 }, { id: 'gateway', x: 690, y: 250 }, { id: 'worker', x: 930, y: 320 }, { id: 'sse', x: 1120, y: 170 }, { id: 'ai', x: 1380, y: 270 }, { id: 'memory', x: 1290, y: 450 }, { id: 'queue', x: 1470, y: 600 },
] as const;
const edges: [string, string][] = [['client', 'api'], ['api', 'auth'], ['auth', 'db'], ['api', 'cache'], ['cache', 'sse'], ['sse', 'ai'], ['ai', 'memory'], ['memory', 'queue'], ['api', 'sse'], ['cache', 'gateway'], ['gateway', 'worker'], ['worker', 'sse']];
const at = (id: string) => nodes.find(n => n.id === id)!;
const HORIZON = 650;
const code = ['@Transactional', 'public Memory recall(UserId id) {', '    return memories.findRecent(id, LIMIT)', '        .orElseThrow(NotFound::new);', '}'];
const terminal = ['$ ./gradlew test', '> Task :test', 'BUILD SUCCESSFUL in 12s', '$ curl -N /api/chat/stream', 'event: token  data: "안녕"'];

function IntroArt() {
    return <svg className="intro-art" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
            <radialGradient id="intro-bg" cx="50%" cy="42%" r="70%"><stop offset="0" stopColor="#25382C"/><stop offset=".55" stopColor="#141F19"/><stop offset="1" stopColor="#0A100C"/></radialGradient>
            <radialGradient id="intro-horizon" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#C4E8A0" stopOpacity=".22"/><stop offset="1" stopColor="#C4E8A0" stopOpacity="0"/></radialGradient>
            <linearGradient id="intro-floor" x1="0" y1={HORIZON} x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#C4E8A0" stopOpacity="0"/><stop offset="1" stopColor="#C4E8A0" stopOpacity=".3"/></linearGradient>
            <pattern id="intro-dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.2" fill="#C4E8A0" fillOpacity=".07"/></pattern>
        </defs>
        <rect width="1600" height="1000" fill="url(#intro-bg)"/>
        <rect width="1600" height={HORIZON} fill="url(#intro-dots)"/>
        <ellipse cx="800" cy={HORIZON} rx="760" ry="70" fill="url(#intro-horizon)"/>
        <g className="intro-floor" stroke="url(#intro-floor)" strokeWidth="1.2" fill="none">
            {Array.from({ length: 25 }, (_, i) => <line key={`v${i}`} x1="800" y1={HORIZON} x2={800 + (i - 12) * 160} y2="1000"/>)}
            {Array.from({ length: 9 }, (_, i) => { const y = HORIZON + (1000 - HORIZON) * ((i + 1) / 9) ** 2; return <line key={`h${i}`} x1="0" y1={y} x2="1600" y2={y}/>; })}
        </g>
        <g className="intro-edges" stroke="#C4E8A0" strokeOpacity=".28" strokeWidth="1.4" strokeDasharray="4 7" fill="none">
            {edges.map(([a, b]) => <line key={`${a}-${b}`} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y}/>)}
        </g>
        <g className="intro-nodes">
            {nodes.map(n => <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
                <circle r="16" fill="none" stroke="#C4E8A0" strokeOpacity=".28"/>
                <circle r="5" fill="#C4E8A0"/>
                <text x="24" y="5" fill="#BDCBBB" fillOpacity=".75" fontSize="17">{n.id}</text>
            </g>)}
        </g>
        <g className="intro-code" fill="#C4E8A0" fillOpacity=".16" fontSize="19">
            {code.map((line, i) => <text key={i} x="72" y={760 + i * 34} xmlSpace="preserve">{line}</text>)}
        </g>
        <g className="intro-code" fill="#F2F4E9" fillOpacity=".14" fontSize="19" textAnchor="end">
            {terminal.map((line, i) => <text key={i} x="1528" y={760 + i * 34}>{line}</text>)}
        </g>
    </svg>;
}

export function IntroCover({ name, role, line }: { name: string; role: string; line: string }) {
    return <div className="intro" data-tone="inverse">
        <IntroArt/>
        <div className="intro-copy">
            <p className="intro-path" aria-hidden="true">~/portfolio</p>
            <p className="intro-name">{name}<span className="intro-caret" aria-hidden="true"/></p>
            <p className="intro-line">{role} — {line}</p>
        </div>
        <a className="intro-hint" href="#hero"><span aria-hidden="true">↓</span>Scroll to explore</a>
    </div>;
}
