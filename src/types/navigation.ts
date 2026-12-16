/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SubTopic {
  id: string;
  title: string;
  path: string;
  description: string;
}

export interface NavItem {
  id: string;
  title: string;
  iconName: string;
  path: string;
  subtopics?: SubTopic[];
  badge?: string;
}

export interface NavGroup {
  id: string;
  groupTitle: string;
  items: NavItem[];
}
