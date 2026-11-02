/** A system illustration, not a simulated app screenshot. */
export function MurmurVisual() {
  return <div className="murmur-visual" data-tone="inverse" aria-label="Murmur 시스템 구성: 모바일 앱, Spring API, AI Provider와 PostgreSQL 기억 저장소">
    <div className="visual-top"><span className="visual-dots" aria-hidden="true"><i/><i/><i/></span><span className="visual-label">~/murmur/system</span></div>
    <div className="visual-orbit" aria-hidden="true"><span/><span/><span/></div>
    <div className="visual-center"><span className="visual-wordmark">murmur<span>↗</span></span><p>대화는 지나가도,<br/>기억은 이어지도록.</p></div>
    <div className="system-nodes"><span>EXPO<span>Mobile</span></span><b aria-hidden="true">↔</b><span>SPRING<span>API · SSE</span></span><b aria-hidden="true">↔</b><span>AI + DATA<span>Memory</span></span></div>
    <p className="visual-caption">시스템 구성 일러스트 · 실제 앱 화면 아님</p>
  </div>;
}
