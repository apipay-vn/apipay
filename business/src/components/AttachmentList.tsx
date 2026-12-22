import type {AttachmentInfo, Locale} from '../data/banks';
import type {Content} from '../content/vi';
import {DownloadIcon, FileIcon} from './Icons';

interface AttachmentListProps {
	attachments: AttachmentInfo[];
	locale: Locale;
	t: Content['banks'];
}

export function AttachmentList({attachments, locale, t}: AttachmentListProps) {
	return (
		<ul className="space-y-2">
			{attachments.map(attachment => (
				<li key={attachment.href}>
					<a
						href={attachment.href}
						download
						className="flex w-full items-center gap-3 rounded-lg border border-border px-3.5 py-3 text-left transition-colors hover:bg-muted/40"
					>
						<FileIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
						<span className="min-w-0 flex-1">
							<span className="block text-sm font-medium">{attachment.title[locale]}</span>
							<span className="block text-xs font-medium uppercase text-muted-foreground">
								{attachment.kind}
							</span>
						</span>
						<span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
							<DownloadIcon className="h-3.5 w-3.5" />
							{t.detail.attachmentsDownload}
						</span>
					</a>
				</li>
			))}
		</ul>
	);
}
