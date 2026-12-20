import ReadingRoomNav from '@/components/blog/ReadingRoomNav'

// Shown the instant an essay link is clicked, so the click never feels dead while the page loads.
export default function EssayLoading() {
  return (
    <div className="rr">
      <ReadingRoomNav onEssay />
      <div className="rr-loading" role="status" aria-live="polite">
        <span className="rr-loading-bar" aria-hidden="true" />
        <p className="rr-loading-text">Opening the essay…</p>
      </div>
    </div>
  )
}
