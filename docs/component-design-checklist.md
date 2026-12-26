# Component design review · 组件设计检查

Use the [design principles](https://rsuitejs.com/guide/design-principles/) to review a real task. Mark unrelated checks N/A. In the PR, describe the decision, the behavior to preserve and how you verified it.

参考[设计原则](https://rsuitejs.com/zh/guide/design-principles/)走完一次真实任务。在 PR 中写清设计取舍、要保留的行为和验证方法。无关项可以跳过。

- [ ] **Comparison · 信息比较** Can people identify a record and compare the relevant values with long labels, realistic amounts and a dense layout? 用长标签和真实数量级的数据检查紧凑布局下的记录识别、单位和对齐。
- [ ] **Continuity · 任务连续性** What happens to filters, pagination, selection and focus when a record changes or disappears? 检查编辑、取消、删除最后一行后，筛选、页码、选择和焦点是否仍然合理。
- [ ] **Scope · 操作范围** Does the preview describe the actual change? Include disabled items, partial selections and filters. 对照预览和提交值，检查禁用项、部分选择和跨页全选。
- [ ] **Recovery · 失败恢复** Distinguish loading, empty results and failure. Test a retry with the draft intact and a late response after a new search. 区分加载、空结果和失败，验证重试保留草稿、旧响应不会覆盖新结果。
- [ ] **Predictability · 操作约定** Compare naming, event order and value types with sibling controls. Test controlled and uncontrolled use, clearing and valid falsy values. 对照同类组件的命名、事件顺序和类型，覆盖受控、非受控、清空和数字 0 等合法值。
- [ ] **Composition · 组件扩展** Show the shortest typed example. Verify defaults, explicit overrides and a custom renderer that preserves keyboard interaction. 给出最简类型示例，验证默认值、实例覆盖和自定义渲染后的键盘操作。
- [ ] **Access · 等价操作** Complete the task by keyboard and touch. Check names, error links, focus return, reduced motion, high contrast, narrow widths and RTL. 用键盘和触摸完成任务，核对标签、错误链接、焦点恢复、减少动效、高对比度、窄屏与从右到左布局。

Verify documented props against the public declarations and automate the key interaction. 对照公开类型核对文档，并为关键交互编写回归测试。
