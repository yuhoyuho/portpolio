export function EmptyState({ sectionName, missingFields }: {
    sectionName: string;
    missingFields: string[];
}) {
    if (process.env.NODE_ENV !== 'development' || process.env.LOCAL_CONTENT_PREVIEW !== '1')
        return null;
    return <aside className="empty-state" aria-label={`${sectionName} 입력 상태`}><p>실제 자료 미입력</p><p>{missingFields.join(' · ')}</p></aside>;
}
