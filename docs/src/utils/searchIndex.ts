import {enSidebarConfig, viSidebarConfig} from '@/sidebar.config';

interface SearchItem {
  title: string;
  description: string;
  href: string;
  label: string;
  section?: string;
}

// Every page in the sidebar, in sidebar order, with the title and description from the page itself.
export function createSearchItems(pages: Record<string, {title?: string; description?: string}>): SearchItem[] {
  const items = new Map<string, SearchItem>();

  for (const group of [...viSidebarConfig, ...enSidebarConfig]) {
    for (const {href = '', label} of [group, ...(group.children ?? [])]) {
      const path = href.split('#')[0];
      if (!pages[path]) continue;

      const {title = label, description = ''} = pages[path];
      items.set(path, {title, description, href: path, label, section: href === group.href ? undefined : group.label});
    }
  }

  return [...items.values()];
}
