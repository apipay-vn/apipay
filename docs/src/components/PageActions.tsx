import {useLocale} from "@/lib/i18n";
import {useState} from "react";
import {CopyLabel} from "./CodeTabs";

async function fetchMarkdown(url: string): Promise<Blob> {
	const response = await fetch(url);
	// A missing file comes back as the app's own HTML with status 200.
	if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
		throw new Error(`No markdown at ${url}`);
	}
	return new Blob([await response.text()], {type: "text/plain"});
}

export function PageActions({markdownUrl}: {markdownUrl: string}) {
	const locale = useLocale();
	const [copied, setCopied] = useState(false);

	const labels = locale === "en"
		? {copy: "Copy for AI", copied: "Copied", view: "View Markdown"}
		: {copy: "Sao chép cho AI", copied: "Đã sao chép", view: "Xem Markdown"};

	const handleCopy = async () => {
		try {
			// Safari rejects a clipboard write that starts after an await, so it gets the promise.
			await navigator.clipboard.write([new ClipboardItem({"text/plain": fetchMarkdown(markdownUrl)})]);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			window.location.assign(markdownUrl);
		}
	};

	return (
		<div className="page-actions">
			<button type="button" data-slot="button" data-variant="outline" onClick={handleCopy}>
				<CopyLabel copied={copied} copyText={labels.copy} copiedText={labels.copied} />
			</button>
			<a href={markdownUrl} target="_blank" rel="noopener noreferrer" data-slot="button" data-variant="outline">
				{labels.view}
			</a>
		</div>
	);
}
