import SectionHeading from '../components/common/SectionHeading';

export default function PlaceholderPage({ title, description }) {
  return (
    <section className="section-space">
      <div className="container-premium">
        <SectionHeading eyebrow="D-KartS" title={title} copy={description} />
        <div className="rounded-premium border border-line bg-surface p-10 text-muted">This section is being crafted in an upcoming phase with full functionality and backend integration.</div>
      </div>
    </section>
  );
}
