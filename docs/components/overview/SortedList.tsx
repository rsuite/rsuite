import { matchesPage, type MenuItem } from '@/hooks/usePages';
import sortBy from 'lodash/sortBy';
import kebabCase from 'lodash/kebabCase';
import Link from '@/components/Link';
import styles from './SortedList.module.scss';

interface ItemType {
  category: string;
  href: string;
  target?: string;
  componentName: string;
  isComponent: boolean;
}

interface SortedObject {
  [key: string]: ItemType[];
}

export function getSortedComponents(components: MenuItem[], search: string): SortedObject {
  const entries = new Map<string, ItemType>();

  components.forEach(group => {
    group.children.forEach(item => {
      const names = [...(item.components || []), ...(item.hooks || []), ...(item.apis || [])];
      // Keep keyword and category searches, but narrow a subcomponent search to its exports.
      const matches = search ? names.filter(name => matchesPage({ name }, search)) : [];
      const exports = matches.length ? matches : names;
      (exports.length ? exports : [item.name]).forEach(componentName => {
        // Some integrations also list components with their own documentation.
        if (entries.has(componentName) && item.name !== componentName) return;
        const isComponent = item.components?.includes(componentName);
        const hash = isComponent ? `#code-lt-${kebabCase(componentName)}-gt-code` : '';
        entries.set(componentName, {
          category: componentName[0].toUpperCase(),
          isComponent,
          href: item.url || `/components/${item.id}${hash}`,
          target: item.target,
          componentName
        });
      });
    });
  });

  const groups: SortedObject = {};
  for (const item of sortBy(Array.from(entries.values()), item =>
    item.componentName.toUpperCase()
  )) {
    (groups[item.category] ??= []).push(item);
  }
  return groups;
}

export function SortedList({ groups }: { groups: SortedObject }) {
  return (
    <>
      {Object.entries(groups).map(([category, items]) => (
        <section key={category} className={styles.group}>
          <h2 id={`letter-${category}`} tabIndex={-1}>
            {category}
          </h2>
          <ul>
            {items.map(item => (
              <li key={item.componentName}>
                <Link href={item.href} target={item.target}>
                  {item.isComponent ? `<${item.componentName}>` : item.componentName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
