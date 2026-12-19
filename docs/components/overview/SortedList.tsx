import React from 'react';
import sortBy from 'lodash/sortBy';
import kebabCase from 'lodash/kebabCase';
import Link from '@/components/Link';
import { List } from 'rsuite';
import styles from './SortedList.module.scss';

interface ItemType {
  category: string;
  id: string;
  componentName: string;
  isComponent: boolean;
}

interface SortedObject {
  [key: string]: ItemType[];
}

interface SortedListProps {
  components: any[];
}

function getSortedComponents(components): SortedObject {
  const list = [];

  components.forEach(child => {
    child.children.forEach(item => {
      const names = [...(item.components || []), ...(item.hooks || []), ...(item.apis || [])];
      (names.length ? names : [item.name]).forEach(componentName => {
        list.push({
          category: componentName[0].toUpperCase(),
          isComponent: item.components?.includes(componentName),
          id: item.id,
          componentName
        });
      });
    });
  });

  const sortedList = sortBy(list, item => item.componentName);
  const categorizedList = {};

  sortedList.forEach(item => {
    if (!categorizedList[item.category]) {
      categorizedList[item.category] = [];
    }

    categorizedList[item.category].push(item);
  });

  return categorizedList;
}

export const SortedList = React.forwardRef(function SortedList(
  props: SortedListProps,
  ref: React.Ref<HTMLDivElement>
) {
  const { components, ...rest } = props;
  const sortedList = getSortedComponents(components);

  return (
    <div {...rest} ref={ref}>
      {Object.entries(sortedList).map(([category, items]) => {
        return (
          <div key={category} className={styles['rs-sorted-list']}>
            <h3 className={styles['rs-sorted-title']}>{category}</h3>
            <List>
              {items.map((item, index) => (
                <List.Item key={index} index={index}>
                  <Link
                    href={
                      item.isComponent
                        ? `/components/${item.id}#code-lt-${kebabCase(item.componentName)}-gt-code`
                        : `/components/${item.id}`
                    }
                  >
                    {item.isComponent ? `<${item.componentName}>` : item.componentName}
                  </Link>
                </List.Item>
              ))}
            </List>
          </div>
        );
      })}
    </div>
  );
});
