/** The expanded row under a benchmark: task, metadata, links. Display only. */
import CopyCitationButton from './CopyCitationButton';
import type { BenchmarkDetails, DetailLink } from './explore.types';

function OutLink({ link }: { link: DetailLink }) {
  if (link.href === null) return <span>{link.label}</span>;
  return (
    <a href={link.href} target="_blank" rel="noopener">
      {link.label} <span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function BenchmarkDetailsRow({
  id,
  details,
}: {
  id: string;
  details: BenchmarkDetails;
}) {
  return (
    <tr className="cd-details">
      <td id={id} colSpan={5} className="pt-0 pr-4 pb-5 pl-[38px]">
        <div className="grid grid-cols-1 gap-x-10 gap-y-4 text-sm leading-normal md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <div className="text-[15px]">
              <span className="font-semibold text-cd-ink">{details.family}</span>
              {details.subtask !== null && (
                <>
                  {' '}
                  <span aria-hidden="true" className="text-cd-muted">
                    ›
                  </span>
                  <span className="sr-only">, sub-task</span>{' '}
                  <span className="cd-subtask">{details.subtask}</span>
                </>
              )}
            </div>
            <div className="mt-2 text-cd-text-3">Judgment</div>
            <p className="mt-0.5 mb-0 max-w-[46em] text-cd-text-2">{details.judgment ?? '—'}</p>
          </div>
          <div className="flex flex-col gap-3">
            <dl className="m-0 grid grid-cols-[130px_minmax(0,1fr)] gap-y-1">
              <dt className="text-cd-text-3">Language</dt>
              <dd className="m-0 text-cd-ink">{details.languages}</dd>
              <dt className="text-cd-text-3">Application domain</dt>
              <dd className="m-0 text-cd-ink">{details.domain}</dd>
              <dt className="text-cd-text-3">Venue</dt>
              <dd className="m-0 text-cd-ink">{details.venue}</dd>
              <dt className="text-cd-text-3">Listed on</dt>
              <dd className="m-0 text-cd-ink">
                {details.hubs.length === 0
                  ? 'Neither Hugging Face nor Papers with Code'
                  : details.hubs.map((hub, index) => (
                      <span key={hub.label}>
                        {index > 0 && ' · '}
                        <OutLink link={hub} />
                      </span>
                    ))}
              </dd>
              {details.suites.length > 0 && (
                <>
                  <dt className="text-cd-text-3">Included in</dt>
                  <dd className="m-0 text-cd-ink">{details.suites.join(', ')}</dd>
                </>
              )}
            </dl>
            {details.deadDataset !== null && (
              <p className="m-0 text-cd-text-3">
                <span aria-hidden="true">– </span>
                The paper&rsquo;s{' '}
                <a href={details.deadDataset.href} target="_blank" rel="noopener">
                  dataset link
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>{' '}
                did not answer on {details.deadDataset.checkedOn}.
              </p>
            )}
            <div className="flex flex-wrap gap-x-5 gap-y-1 font-semibold">
              {details.links.map((link) => (
                <OutLink key={link.label} link={link} />
              ))}
              <CopyCitationButton citation={details.citation} />
              <a href={details.bibtexUrl} target="_blank" rel="noopener">
                BibTeX <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}
