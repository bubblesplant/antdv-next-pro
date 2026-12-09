import type { VueWrapper } from '@vue/test-utils'

import type {
  ProCardProps,
  ProFilter,
  ProSort,
  ProTableInstance,
  SchemaFormInstance,
} from '../src/types'
import { flushPromises, mount } from '@vue/test-utils'
import { ConfigProvider, Table, theme } from 'antdv-next'
import enUS from 'antdv-next/locale/en_US'
import zhCN from 'antdv-next/locale/zh_CN'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { defineComponent, h, nextTick, ref } from 'vue'

import EditableProTable from '../src/EditableProTable.vue'
import ProCard from '../src/ProCard.vue'
import ProTable from '../src/ProTable.vue'
import { resolveCssVariableColor } from './helpers/themeProbe'
import '../src/style.css'

interface Row extends Record<string, unknown> {
  id: number
  name: string
  status?: string
}

interface ExtendedProTableInstance extends ProTableInstance<Row> {
  getRowsData: () => Row[]
}

interface RequestResult {
  data: Row[]
  total: number
}

let wrapper: VueWrapper | undefined
const initialClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
const columnsStateStorageKey = 'antdv-next-pro:test:capabilities:columns-state'

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
  window.localStorage.removeItem(columnsStateStorageKey)

  if (initialClipboardDescriptor) {
    Object.defineProperty(navigator, 'clipboard', initialClipboardDescriptor)
  } else {
    Reflect.deleteProperty(navigator, 'clipboard')
  }

  vi.restoreAllMocks()
})

function buttonByText(text: string) {
  const normalizeName = (value?: string) => value?.replace(/\s+/g, '').trim()
  const button = wrapper?.findAll('button').find((candidate) => {
    const names = [
      candidate.text(),
      candidate.attributes('title'),
      candidate.attributes('aria-label'),
    ]
    return names.some((name) => normalizeName(name) === normalizeName(text))
  })
  if (!button) throw new Error(`Button not found: ${text}`)
  return button
}

describe('ProTable browser capabilities', () => {
  it('shows pagination ranges and totals by default and preserves custom or hidden totals', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: Array.from({ length: 6 }, (_, index) => ({ id: index, name: `Row ${index}` })),
        search: false,
        toolbar: false,
      },
    })
    await flushPromises()
    expect(wrapper.get('.ant-pagination-total-text').text()).toBe('第 1-6 条/总共 6 条')

    await wrapper.setProps({ pagination: { pageSize: 3 } })
    expect(wrapper.get('.ant-pagination-total-text').text()).toBe('第 1-3 条/总共 6 条')
    await wrapper.get('.ant-pagination-item-2 a').trigger('click')
    expect(wrapper.get('.ant-pagination-total-text').text()).toBe('第 4-6 条/总共 6 条')

    await wrapper.setProps({ dataSource: [] })
    expect(wrapper.get('.ant-pagination-total-text').text()).toBe('第 0-0 条/总共 0 条')

    const showTotal = vi.fn((total: number, range: [number, number]) =>
      h('strong', `Showing ${range.join('-')} of ${total}`),
    )
    await wrapper.setProps({ pagination: { showTotal } })
    expect(wrapper.get('.ant-pagination-total-text strong').text()).toBe('Showing 0-0 of 0')
    expect(showTotal).toHaveBeenLastCalledWith(0, [0, 0])

    await wrapper.setProps({ pagination: { showTotal: undefined } })
    expect(wrapper.find('.ant-pagination-total-text').exists()).toBe(false)
    await wrapper.setProps({ pagination: {} })
    expect(wrapper.get('.ant-pagination-total-text').text()).toBe('第 0-0 条/总共 0 条')
    await wrapper.setProps({ pagination: false })
    expect(wrapper.find('[data-pro-table-pagination]').exists()).toBe(false)
  })

  it.each([
    { kind: 'standard', virtual: false, bodySelector: '.ant-table-body' },
    { kind: 'virtual', virtual: true, bodySelector: '.ant-table-tbody-virtual-holder' },
  ])(
    'resets the $kind table body on pagination unless disabled',
    async ({ virtual, bodySelector }) => {
      const container = document.createElement('div')
      container.style.cssText = 'height: 120px; overflow: auto; overflow-anchor: none'
      document.body.append(container)
      wrapper = mount(ProTable, {
        attachTo: container,
        props: {
          columns: [{ title: 'Name', dataIndex: 'name', width: 480 }],
          dataSource: Array.from({ length: 30 }, (_, id) => ({ id, name: `Row ${id}` })),
          pagination: { defaultPageSize: 10 },
          scroll: { x: 480, y: 100 },
          search: false,
          toolbar: false,
          virtual,
        },
      })
      await flushPromises()

      const body = wrapper.get(bodySelector).element as HTMLElement
      body.style.overflowAnchor = 'none'
      container.scrollTop = 30
      body.scrollTop = 80
      expect(container.scrollTop).toBe(30)
      expect(body.scrollTop).toBe(80)

      await wrapper.get('.ant-pagination-item-2 a').trigger('click')
      expect(wrapper.get('.ant-pagination-item-active').text()).toBe('2')
      await expect.poll(() => body.scrollTop).toBe(0)
      expect(container.scrollTop).toBe(30)

      await wrapper.setProps({ scroll: { x: 480, y: 100, scrollToFirstRowOnChange: false } })
      body.scrollTop = 80
      await wrapper.get('.ant-pagination-item-3 a').trigger('click')
      expect(wrapper.get('.ant-pagination-item-active').text()).toBe('3')
      expect(body.scrollTop).toBe(80)
      expect(container.scrollTop).toBe(30)
    },
  )

  it('updates default pagination totals when the native locale changes', async () => {
    const locale = ref(enUS)
    wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(
            ConfigProvider,
            { locale: locale.value },
            {
              default: () =>
                h(ProTable, {
                  columns: [{ title: 'Name', dataIndex: 'name' }],
                  dataSource: [{ id: 1, name: 'Ada' }],
                  search: false,
                  toolbar: false,
                }),
            },
          ),
      }),
      { attachTo: document.body },
    )
    await flushPromises()
    expect(wrapper.get('.ant-pagination-total-text').text()).toBe('1-1 of 1 items')
    locale.value = zhCN
    await nextTick()
    expect(wrapper.get('.ant-pagination-total-text').text()).toBe('第 1-1 条/总共 1 条')
  })

  it('preserves editable toolbar slots by default and hides them only when explicitly disabled', async () => {
    wrapper = mount(EditableProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        value: [{ id: 1, name: 'Ada' }],
      },
      slots: {
        'toolbar-title': () => h('strong', { 'data-testid': 'editable-title' }, 'Editable users'),
        'toolbar-actions': () => h('button', { 'data-testid': 'editable-action' }, 'Export'),
      },
    })
    await flushPromises()
    expect(wrapper.get('[data-testid="editable-title"]').text()).toBe('Editable users')
    expect(wrapper.get('[data-testid="editable-action"]').text()).toBe('Export')
    const table = wrapper.findComponent(ProTable)
    table
      .findComponent(Table)
      .vm.$emit('change', {}, { name: ['Ada'] }, { field: 'name', order: 'ascend' })
    await flushPromises()
    expect((wrapper.vm as unknown as ProTableInstance<Row>).getSortFilter()).toEqual({
      sort: { name: 'ascend' },
      filter: { name: ['Ada'] },
    })
    await wrapper.setProps({ toolbar: false })
    expect(wrapper.find('[data-pro-table-list-toolbar]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="editable-action"]').exists()).toBe(false)
  })

  it('places search before a themed card containing the toolbar, table and pagination', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [{ id: 1, name: 'Ada' }],
        toolbar: { title: 'Users' },
      },
    })
    await flushPromises()
    const root = wrapper.element as HTMLElement
    const search = wrapper.get('[data-pro-table-search]').element
    const card = wrapper.get('[data-pro-table-container]').element
    expect(wrapper.findAllComponents(ProCard)).toHaveLength(2)
    expect(wrapper.find('[data-pro-card-header]').exists()).toBe(false)
    expect(search.nextElementSibling).toBe(card)
    expect(card.contains(wrapper.get('[data-pro-table-list-toolbar]').element)).toBe(true)
    expect(card.contains(wrapper.get('.ant-table-wrapper').element)).toBe(true)
    expect(card.contains(wrapper.get('[data-pro-table-pagination]').element)).toBe(true)
    expect(getComputedStyle(search).backgroundColor).toBe(
      resolveCssVariableColor(root, '--antdv-next-pro-color-bg-container'),
    )
    expect(getComputedStyle(card).backgroundColor).toBe(getComputedStyle(search).backgroundColor)
    expect(getComputedStyle(search).boxShadow).toBe('none')
    expect(getComputedStyle(card).boxShadow).toBe('none')
    expect(
      getComputedStyle(wrapper.get('[data-pro-table-search] .ant-pro-card-body').element).padding,
    ).toBe('0px')
    expect(getComputedStyle(wrapper.get('[data-pro-query-filter]').element).padding).toBe('24px')
    expect(
      getComputedStyle(wrapper.get('[data-pro-table-container] .ant-pro-card-body').element)
        .paddingTop,
    ).toBe('0px')
    expect(card.getBoundingClientRect().top).toBeGreaterThan(search.getBoundingClientRect().bottom)
    await wrapper.setProps({ cardProps: { boxShadow: true } })
    expect(getComputedStyle(card).boxShadow).not.toBe('none')
    expect(getComputedStyle(search).boxShadow).toBe('none')
  })

  it('merges card semantic styles and legacy body styles with toolbar spacing', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [{ id: 1, name: 'Ada' }],
        search: false,
        cardProps: {
          title: 'Users',
          extra: 'Details',
          bodyStyle: { padding: '14px' },
          styles: {
            root: { boxShadow: '0 0 5px rgb(255, 0, 0)', borderRadius: '18px' },
            header: { paddingBottom: '10px' },
            title: { fontSize: '19px' },
            extra: { fontSize: '13px' },
            body: { padding: '20px' },
          },
        },
      },
    })
    await flushPromises()
    const card = wrapper.get('[data-pro-table-container]')
    const body = card.get('.ant-pro-card-body')
    expect(getComputedStyle(card.element).boxShadow).toBe('rgb(255, 0, 0) 0px 0px 5px 0px')
    expect(getComputedStyle(card.element).borderRadius).toBe('18px')
    expect(getComputedStyle(card.get('.ant-pro-card-header').element).paddingBottom).toBe('10px')
    expect(getComputedStyle(card.get('.ant-pro-card-title').element).fontSize).toBe('19px')
    expect(getComputedStyle(card.get('.ant-pro-card-extra').element).fontSize).toBe('13px')
    expect(getComputedStyle(body.element).padding).toBe('20px')

    await wrapper.setProps({ cardProps: { bodyStyle: { padding: '14px' } } })
    expect(getComputedStyle(body.element).padding).toBe('14px')
    await wrapper.setProps({ cardProps: {} })
    expect(getComputedStyle(body.element).paddingTop).toBe('0px')
    expect(getComputedStyle(body.element).paddingRight).toBe('24px')
    await wrapper.setProps({ toolbar: false })
    expect(getComputedStyle(body.element).padding).toBe('0px')
    await wrapper.setProps({
      cardProps: {
        bodyStyle: { paddingTop: '14px' },
        styles: { body: { padding: '20px' } },
      },
    })
    expect(getComputedStyle(body.element).padding).toBe('20px')
  })

  it('resolves functional card styles with reactive ProCard props', async () => {
    const styles = vi.fn(({ props: card }: { props: ProCardProps }) => ({
      root: { borderRadius: card.size === 'small' ? '6px' : '18px' },
      body: { paddingInline: card.size === 'small' ? '6px' : '18px' },
    }))
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [],
        search: false,
        cardProps: { size: 'small', styles },
      },
    })
    await flushPromises()
    const card = wrapper.get('[data-pro-table-container]')
    const body = card.get('.ant-pro-card-body')
    expect(styles).toHaveBeenCalledWith({ props: expect.objectContaining({ size: 'small' }) })
    expect(getComputedStyle(card.element).borderRadius).toBe('6px')
    expect(getComputedStyle(body.element).paddingLeft).toBe('6px')
    expect(getComputedStyle(body.element).paddingTop).toBe('0px')
    await wrapper.setProps({ cardProps: { size: 'default', styles } })
    expect(getComputedStyle(card.element).borderRadius).toBe('18px')
    expect(getComputedStyle(body.element).paddingLeft).toBe('18px')
  })

  it('honors legacy card borders, explicit variants and table/search border settings', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [],
      },
    })
    await flushPromises()
    const card = wrapper.get('[data-pro-table-container]')
    const search = wrapper.get('[data-pro-table-search]')
    expect(getComputedStyle(card.element).borderTopWidth).toBe('0px')
    await wrapper.setProps({ cardProps: { bordered: true } })
    expect(getComputedStyle(card.element).borderTopWidth).toBe('1px')
    await wrapper.setProps({ cardProps: { bordered: true, variant: 'borderless' } })
    expect(getComputedStyle(card.element).borderTopWidth).toBe('0px')
    await wrapper.setProps({ cardBordered: { table: true, search: false } })
    expect(getComputedStyle(card.element).borderTopWidth).toBe('1px')
    expect(getComputedStyle(search.element).borderTopWidth).toBe('0px')
    await wrapper.setProps({ cardBordered: { table: false, search: true } })
    expect(getComputedStyle(card.element).borderTopWidth).toBe('0px')
    expect(getComputedStyle(search.element).borderTopWidth).toBe('1px')
    await wrapper.setProps({ cardProps: false, cardBordered: true })
    expect(getComputedStyle(card.element).borderTopWidth).toBe('0px')
    expect(getComputedStyle(card.element).boxShadow).toBe('none')
  })

  it('removes toolbar spacing when all controls or the toolbar renderer are disabled', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [],
        search: false,
        options: false,
      },
    })
    await flushPromises()
    const body = wrapper.get('[data-pro-table-container] .ant-pro-card-body')
    expect(wrapper.find('[data-pro-table-list-toolbar]').exists()).toBe(false)
    expect(getComputedStyle(body.element).padding).toBe('0px')
    await wrapper.setProps({ headerTitle: 'Users' })
    expect(wrapper.get('[data-pro-table-list-toolbar]').text()).toContain('Users')
    expect(getComputedStyle(body.element).paddingRight).toBe('24px')
    await wrapper.setProps({ toolBarRender: false })
    expect(wrapper.find('[data-pro-table-list-toolbar]').exists()).toBe(false)
    expect(getComputedStyle(body.element).padding).toBe('0px')
    await wrapper.setProps({ cardProps: { bodyStyle: { padding: '8px' } } })
    expect(getComputedStyle(body.element).padding).toBe('8px')
  })

  it('submits and clears toolbar keywords even when the query form is disabled', async () => {
    const request = vi.fn(async (): Promise<RequestResult> => ({ data: [], total: 0 }))
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        request,
        search: false,
        options: { search: { name: 'q', placeholder: 'Find users' } },
        pagination: { defaultCurrent: 3 },
      },
    })
    await flushPromises()
    expect(wrapper.find('[data-pro-table-search]').exists()).toBe(false)
    await wrapper.get('[data-pro-table-toolbar-search] input').setValue('Ada')
    await wrapper.get('[data-pro-table-toolbar-search] .ant-input-search-btn').trigger('click')
    await flushPromises()
    expect(request).toHaveBeenLastCalledWith({ q: 'Ada', current: 1, pageSize: 10 }, {}, {})
    await (wrapper.vm as unknown as ProTableInstance<Row>).reset()
    await flushPromises()
    expect(request).toHaveBeenLastCalledWith({ current: 3, pageSize: 10 }, {}, {})
    expect(
      (wrapper.get('[data-pro-table-toolbar-search] input').element as HTMLInputElement).value,
    ).toBe('')
  })

  it('filters local rows with toolbar search and honors an async search veto', async () => {
    const onSearch = vi.fn(async (value: string) =>
      value === 'blocked' ? (false as const) : undefined,
    )
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [
          { id: 1, name: 'Ada' },
          { id: 2, name: 'Grace' },
        ],
        toolbar: { title: 'Users', search: { onSearch } },
        search: false,
        pagination: false,
      },
    })
    await flushPromises()
    await wrapper.get('[data-pro-table-toolbar-search] input').setValue('ada')
    await wrapper.get('[data-pro-table-toolbar-search] .ant-input-search-btn').trigger('click')
    await flushPromises()
    expect(wrapper.get('.ant-table-tbody').text()).toContain('Ada')
    expect(wrapper.get('.ant-table-tbody').text()).not.toContain('Grace')
    await wrapper.get('[data-pro-table-toolbar-search] input').setValue('blocked')
    await wrapper.get('[data-pro-table-toolbar-search] .ant-input-search-btn').trigger('click')
    await flushPromises()
    expect(onSearch).toHaveBeenLastCalledWith('blocked')
    expect(wrapper.get('.ant-table-tbody').text()).toContain('Ada')
    await wrapper.get('[data-pro-table-toolbar-search] input').setValue('')
    await wrapper.get('[data-pro-table-toolbar-search] .ant-input-search-btn').trigger('click')
    await flushPromises()
    expect(wrapper.get('.ant-table-tbody').text()).toContain('Grace')
  })

  it('stacks the default search labels and aligns the action row inside a narrow table', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      attrs: { style: { width: '346px' } },
      props: {
        columns: [
          { title: '服务', dataIndex: 'service' },
          { title: '状态', dataIndex: 'status', valueType: 'select', valueEnum: { open: '开启' } },
        ],
        dataSource: [],
        pagination: false,
        options: false,
      },
    })
    const card = wrapper.get('[data-pro-table-search]')
    const form = card.get('form')
    await vi.waitFor(() => expect(form.classes()).toContain('ant-form-vertical'))
    expect(card.findAll('[data-pro-query-col]').filter((field) => field.isVisible())).toHaveLength(
      1,
    )
    await card.get('button[aria-expanded="false"]').trigger('click')

    const input = card.get('input').element.getBoundingClientRect()
    const select = card.get('.ant-select').element.getBoundingClientRect()
    const submit = card.get('button[type="submit"]').element.getBoundingClientRect()
    const collapse = card.get('button[aria-expanded="true"]').element.getBoundingClientRect()
    const bounds = card.element.getBoundingClientRect()
    expect(input.left - bounds.left).toBeCloseTo(24, 0)
    expect(bounds.right - input.right).toBeCloseTo(24, 0)
    expect(select.left).toBeCloseTo(input.left, 0)
    expect(select.right).toBeCloseTo(input.right, 0)
    expect(submit.top - select.top).toBeCloseTo(select.top - input.top, 0)
    expect(collapse.right).toBeCloseTo(select.right, 0)

    await wrapper.setProps({ style: { width: '576px' } })
    await vi.waitFor(() => expect(form.classes()).toContain('ant-form-horizontal'))
    expect(card.get('[data-pro-query-col]').element.getBoundingClientRect().width).toBeCloseTo(
      (576 - 24) / 3,
      0,
    )

    await wrapper.setProps({ form: { layout: 'vertical' } })
    expect(form.classes()).toContain('ant-form-vertical')
    expect(card.get('[data-pro-query-col]').element.getBoundingClientRect().width).toBeCloseTo(
      (576 - 24) / 2,
      0,
    )
  })

  it('wraps LightFilter tags instead of switching to a query grid in a narrow table', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      attrs: { style: { width: '620px' } },
      props: {
        columns: ['Service name', 'Deployment state', 'Request status'].map((title, index) => ({
          title,
          dataIndex: `field${index}`,
        })),
        dataSource: [],
        pagination: false,
        search: { filterType: 'light' },
      },
    })
    await flushPromises()
    const container = wrapper.get('[data-pro-light-container]').element
    const tags = [...container.children]
    const top = (element: Element) => element.getBoundingClientRect().top
    expect(tags).toHaveLength(3)
    expect(top(tags[0]!)).toBeCloseTo(top(tags[2]!), 0)
    const root = wrapper.element as HTMLElement
    root.style.width = '230px'
    expect(top(tags[2]!)).toBeGreaterThan(top(tags[0]!))
    expect(wrapper.find('[data-pro-query-row]').exists()).toBe(false)
  })

  it('reflows a partially configured search grid when the container resizes', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [1, 2, 3, 4].map((id) => ({ title: `Field ${id}`, dataIndex: `field${id}` })),
        dataSource: [],
        search: { span: { xs: 24, md: 8 }, defaultCollapsed: true },
        pagination: false,
      },
    })
    const root = wrapper.element as HTMLElement
    root.style.width = '575px'
    await vi.waitFor(() =>
      expect(
        wrapper!.findAll('.ant-pro-query-filter-col').filter((field) => field.isVisible()),
      ).toHaveLength(1),
    )
    expect((wrapper.get('[data-pro-query-col]').element as HTMLElement).style.maxWidth).toBe('100%')
    root.style.width = '576px'
    await vi.waitFor(() =>
      expect(
        wrapper!.findAll('.ant-pro-query-filter-col').filter((field) => field.isVisible()),
      ).toHaveLength(2),
    )
  })

  it('forwards search gutter and allows opting into search field validation', async () => {
    const form = ref<SchemaFormInstance>()
    const rules = [{ required: true, message: 'Enter a name' }]
    const resolveFormItemProps = () => ({ rules })
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name', formItemProps: resolveFormItemProps }],
        dataSource: [],
        pagination: false,
        formRef: form,
        search: { searchGutter: [40, 7] },
      },
    })
    await flushPromises()
    const row = wrapper.get('[data-pro-query-row]')
    const field = wrapper.get('[data-pro-query-col]')
    expect(getComputedStyle(row.element).rowGap).toBe('7px')
    expect(getComputedStyle(row.element).marginInlineStart).toBe('-20px')
    expect(getComputedStyle(field.element).paddingInlineStart).toBe('20px')
    await expect(form.value?.submit()).resolves.toEqual({})

    await wrapper.setProps({ search: { searchGutter: [0, 0], ignoreRules: false } })
    expect(getComputedStyle(row.element).rowGap).toBe('0px')
    expect(getComputedStyle(field.element).paddingInlineStart).toBe('0px')
    await expect(form.value?.submit()).rejects.toBeDefined()
    expect(wrapper.text()).toContain('Enter a name')

    await wrapper.setProps({ form: { ignoreRules: true } })
    await expect(form.value?.submit()).resolves.toEqual({})
    expect(resolveFormItemProps().rules).toEqual([{ required: true, message: 'Enter a name' }])
  })

  it('applies postData only to rendered rows and preserves the source data', async () => {
    const source: Row[] = [
      { id: 1, name: 'Ada', status: 'active' },
      { id: 2, name: 'Grace', status: 'disabled' },
    ]
    const postData = vi.fn((rows: Record<string, unknown>[]) =>
      rows
        .filter((row) => row.status === 'active')
        .map((row) => ({ ...row, name: `${String(row.name)} (processed)` })),
    )

    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: source,
        postData,
        rowKey: 'id',
        search: false,
        pagination: false,
        options: false,
      },
    })
    await flushPromises()

    const table = wrapper.vm as unknown as ExtendedProTableInstance
    expect(wrapper.text()).toContain('Ada (processed)')
    expect(wrapper.text()).not.toContain('Grace')
    expect(postData).toHaveBeenCalled()
    expect(postData.mock.calls.at(-1)?.[0]).not.toBe(source)
    expect(source).toEqual([
      { id: 1, name: 'Ada', status: 'active' },
      { id: 2, name: 'Grace', status: 'disabled' },
    ])
    expect(table.getRowsData()).toEqual(source)
  })

  it('reports rejected requests, clears loading and keeps the previous rows', async () => {
    const error = new Error('network unavailable')
    let rejectRequest: ((reason?: unknown) => void) | undefined
    const request = vi.fn(
      () =>
        new Promise<RequestResult>((_resolve, reject) => {
          rejectRequest = reject
        }),
    )

    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [{ id: 1, name: 'cached row' }],
        request,
        manualRequest: true,
        rowKey: 'id',
        search: false,
        pagination: false,
        options: false,
      },
    })
    await flushPromises()
    const table = wrapper.vm as unknown as ExtendedProTableInstance

    const pendingReload = table.reload()
    await nextTick()
    expect(wrapper.findComponent(Table).props('loading')).toBe(true)

    rejectRequest?.(error)
    await pendingReload
    await nextTick()

    expect(wrapper.findComponent(Table).props('loading')).toBe(false)
    expect(wrapper.text()).toContain('cached row')
    expect(table.getRowsData()).toEqual([{ id: 1, name: 'cached row' }])
    expect(wrapper.emitted('requestError')?.at(-1)).toEqual([error])
  })

  it('supports setPageInfo, clearSelected and reset through the exposed ref API', async () => {
    const request = vi.fn(
      async (
        _params: Record<string, unknown>,
        _sort: ProSort,
        _filter: ProFilter,
      ): Promise<RequestResult> => ({
        data: [{ id: 1, name: 'Ada', status: 'active' }],
        total: 100,
      }),
    )
    const onSelectionChange = vi.fn()

    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          { title: 'Name', dataIndex: 'name', sorter: true },
          {
            title: 'Status',
            dataIndex: 'status',
            filters: [{ text: 'Active', value: 'active' }],
          },
        ],
        dataSource: [{ id: 1, name: 'Ada', status: 'active' }],
        request,
        manualRequest: true,
        rowKey: 'id',
        rowSelection: { onChange: onSelectionChange },
        search: false,
        pagination: {
          defaultCurrent: 2,
          defaultPageSize: 5,
          showSizeChanger: false,
        },
        options: false,
      },
    })
    await flushPromises()
    const table = wrapper.vm as unknown as ExtendedProTableInstance

    wrapper
      .findComponent(Table)
      .vm.$emit(
        'change',
        {},
        { status: ['active'] },
        { columnKey: 'name', field: 'name', order: 'descend' },
      )
    await flushPromises()

    expect(table.getSortFilter()).toEqual({
      sort: { name: 'descend' },
      filter: { status: ['active'] },
    })
    const snapshot = table.getSortFilter()
    snapshot.sort.name = 'ascend'
    snapshot.filter.status?.push('disabled')
    expect(table.getSortFilter()).toEqual({
      sort: { name: 'descend' },
      filter: { status: ['active'] },
    })

    table.setPageInfo({ current: 3, pageSize: 20 })
    await flushPromises()

    expect(request).toHaveBeenLastCalledWith(
      expect.objectContaining({ current: 3, pageSize: 20 }),
      { name: 'descend' },
      { status: ['active'] },
    )
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      expect.objectContaining({ current: 3, pageSize: 20 }),
      { status: ['active'] },
      { name: 'descend' },
    ])

    const rowSelection = wrapper.findComponent(Table).props('rowSelection') as {
      selectedRowKeys: Array<string | number>
      onChange: (keys: Array<string | number>, rows: Row[]) => void
    }
    rowSelection.onChange([1], [{ id: 1, name: 'Ada', status: 'active' }])
    await nextTick()
    expect(
      (
        wrapper.findComponent(Table).props('rowSelection') as {
          selectedRowKeys: Array<string | number>
        }
      ).selectedRowKeys,
    ).toEqual([1])

    table.clearSelected()
    await nextTick()
    expect(
      (
        wrapper.findComponent(Table).props('rowSelection') as {
          selectedRowKeys: Array<string | number>
        }
      ).selectedRowKeys,
    ).toEqual([])
    expect(onSelectionChange).toHaveBeenLastCalledWith([], [], { type: 'none' })
    expect(wrapper.emitted('selectionChange')?.at(-1)).toEqual([[], []])

    await table.reset()
    await flushPromises()
    expect(request).toHaveBeenLastCalledWith(
      expect.objectContaining({ current: 2, pageSize: 5 }),
      {},
      {},
    )
  })

  it('uses custom search labels and restores local rows when reset', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          {
            title: 'Name',
            dataIndex: 'name',
            fieldProps: { 'data-testid': 'search-name' },
          },
        ],
        dataSource: [
          { id: 1, name: 'Ada' },
          { id: 2, name: 'Grace' },
        ],
        rowKey: 'id',
        search: { searchText: '应用筛选', resetText: '清空条件' },
        pagination: false,
        options: false,
      },
    })
    await flushPromises()

    expect(buttonByText('应用筛选').exists()).toBe(true)
    expect(buttonByText('清空条件').exists()).toBe(true)
    await wrapper.get('[data-testid="search-name"]').setValue('Ada')
    await buttonByText('应用筛选').trigger('click')
    await flushPromises()

    expect(wrapper.findAll('tbody tr.ant-table-row')).toHaveLength(1)
    expect(wrapper.text()).not.toContain('Grace')

    await buttonByText('清空条件').trigger('click')
    await flushPromises()

    expect((wrapper.get('[data-testid="search-name"]').element as HTMLInputElement).value).toBe('')
    expect(wrapper.findAll('tbody tr.ant-table-row')).toHaveLength(2)
    expect(wrapper.text()).toContain('Grace')
  })

  it('localizes built-in search, collapse and toolbar option labels', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [1, 2, 3, 4].map((index) => ({
          title: `Field ${index}`,
          dataIndex: `field${index}`,
        })),
        dataSource: [],
        search: { defaultCollapsed: true, span: 12 },
        pagination: false,
        options: { fullScreen: true },
        localeText: {
          search: 'Search',
          reset: 'Reset',
          expand: 'Expand',
          collapse: 'Collapse',
          density: 'Density',
          densityDefault: 'Default density',
          densityCompact: 'Compact density',
          densityLoose: 'Loose density',
          fullScreen: 'Fullscreen',
          reload: 'Reload',
          setting: 'Column settings',
          columnDisplay: 'Columns',
          columnDrag: 'Drag to reorder',
        },
      },
    })
    await flushPromises()

    expect(buttonByText('Search').exists()).toBe(true)
    expect(buttonByText('Reset').exists()).toBe(true)
    expect(buttonByText('Expand').exists()).toBe(true)
    const collapseIcon = buttonByText('Expand').get('[data-icon="down"]').element
      .parentElement as HTMLElement
    expect(collapseIcon.style.transform).toBe('rotate(0turn)')
    expect(collapseIcon.style.marginInlineStart).toBe('0.5em')
    expect(collapseIcon.style.transitionDuration).toBe('0.3s')
    expect(collapseIcon.style.transitionProperty).toBe('all')
    expect(buttonByText('Reload').exists()).toBe(true)
    expect(buttonByText('Fullscreen').exists()).toBe(true)

    await buttonByText('Expand').trigger('click')
    expect(buttonByText('Collapse').exists()).toBe(true)
    expect(buttonByText('Collapse').get('[data-icon="down"]').element.parentElement).toBe(
      collapseIcon,
    )
    expect(collapseIcon.style.transform).toBe('rotate(0.5turn)')

    await buttonByText('Density').trigger('click')
    await vi.waitFor(() => expect(buttonByText('Compact density').exists()).toBe(true))
    await buttonByText('Compact density').trigger('click')
    expect(wrapper.findComponent(Table).props('size')).toBe('small')

    await buttonByText('Column settings').trigger('click')
    await vi.waitFor(() =>
      expect(wrapper!.get('[data-pro-table-column-settings]').text()).toContain('Field 1'),
    )
    expect(wrapper.get('[data-pro-table-column-settings-header]').text()).toContain('Columns')
    expect(wrapper.get('[data-pro-table-column-drag-handle]').attributes('aria-label')).toBe(
      'Drag to reorder',
    )
  })

  it('prefers search-specific labels and falls back for partial localeText', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [1, 2, 3, 4].map((index) => ({
          title: `Field ${index}`,
          dataIndex: `field${index}`,
        })),
        dataSource: [],
        search: {
          defaultCollapsed: true,
          span: 12,
          searchText: 'Run query',
          resetText: 'Clear query',
        },
        pagination: false,
        localeText: {
          search: 'Locale search',
          setting: 'Settings',
        },
      },
    })
    await flushPromises()

    expect(buttonByText('Run query').exists()).toBe(true)
    expect(buttonByText('Clear query').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Locale search')
    expect(buttonByText('展开').exists()).toBe(true)
    expect(buttonByText('密度').exists()).toBe(true)
    expect(buttonByText('刷新').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="全屏"]').exists()).toBe(false)
    expect(buttonByText('Settings').exists()).toBe(true)
  })

  it('uses Antdv theme tokens for ProTable containers in dark mode', async () => {
    const DarkThemeHost = defineComponent({
      setup() {
        return () =>
          h(
            ConfigProvider,
            { theme: { algorithm: theme.darkAlgorithm } },
            {
              default: () =>
                h(ProTable, {
                  columns: [{ title: 'Name', dataIndex: 'name' }],
                  dataSource: [{ id: 1, name: 'Ada' }],
                  rowKey: 'id',
                  pagination: false,
                }),
            },
          )
      },
    })

    wrapper = mount(DarkThemeHost, { attachTo: document.body })
    await flushPromises()
    await wrapper.get('button[aria-label="列设置"]').trigger('click')
    await vi.waitFor(() =>
      expect(wrapper!.find('[data-pro-table-column-settings]').exists()).toBe(true),
    )

    const root = wrapper.get('[data-pro-table]').element as HTMLElement
    const settings = wrapper.get('[data-pro-table-column-settings]').element as HTMLElement
    const search = wrapper.get('[data-pro-table-search]').element as HTMLElement
    expect(root.style.getPropertyValue('--antdv-next-pro-color-bg-elevated')).not.toBe('')
    expect(getComputedStyle(settings).backgroundColor).toBe(
      resolveCssVariableColor(root, '--antdv-next-pro-color-bg-elevated'),
    )
    expect(getComputedStyle(search).backgroundColor).toBe(
      resolveCssVariableColor(root, '--antdv-next-pro-color-bg-container'),
    )
    expect(
      getComputedStyle(wrapper.get('[data-pro-table-container]').element).backgroundColor,
    ).toBe(getComputedStyle(search).backgroundColor)
  })

  it('ignores stale internal search values while search is disabled', async () => {
    const request = vi.fn(async (params: Record<string, unknown>): Promise<RequestResult> => ({
      data: [{ id: 1, name: typeof params.name === 'string' ? params.name : 'all' }],
      total: 1,
    }))

    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          {
            title: 'Name',
            dataIndex: 'name',
            fieldProps: { 'data-testid': 'search-name' },
          },
        ],
        request,
        rowKey: 'id',
        search: { defaultCollapsed: false },
        pagination: false,
        options: false,
      },
    })
    await flushPromises()

    await wrapper.get('[data-testid="search-name"]').setValue('Ada')
    await buttonByText('查询').trigger('click')
    await flushPromises()
    await vi.waitFor(() => expect(request.mock.calls.at(-1)?.[0]).toEqual({ name: 'Ada' }))

    await wrapper.setProps({ search: false, params: { name: 'Grace' } })
    await flushPromises()
    expect(request.mock.calls.at(-1)?.[0]).toEqual({ name: 'Grace' })
  })

  it('restores local rows when a populated search form is disabled', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          {
            title: 'Name',
            dataIndex: 'name',
            fieldProps: { 'data-testid': 'search-name' },
          },
        ],
        dataSource: [
          { id: 1, name: 'Ada' },
          { id: 2, name: 'Grace' },
        ],
        rowKey: 'id',
        search: { defaultCollapsed: false },
        pagination: false,
        options: false,
      },
    })
    await flushPromises()

    await wrapper.get('[data-testid="search-name"]').setValue('Ada')
    await buttonByText('查询').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('tbody tr.ant-table-row')).toHaveLength(1)

    await wrapper.setProps({ search: false })
    await flushPromises()
    expect(wrapper.findAll('tbody tr.ant-table-row')).toHaveLength(2)
  })

  it('applies columnsState visibility, order and fixed positions to the rendered table', async () => {
    const persistedState = {
      status: { fixed: 'left' as const, order: 0 },
      age: { show: false, order: 1 },
      name: { fixed: 'right' as const, order: 2 },
    }
    window.localStorage.setItem(columnsStateStorageKey, JSON.stringify(persistedState))

    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          { title: 'Name', dataIndex: 'name', width: 140 },
          { title: 'Status', dataIndex: 'status', width: 120 },
          { title: 'Age', dataIndex: 'age', width: 90 },
        ],
        dataSource: [{ id: 1, name: 'Ada', status: 'active', age: 36 }],
        rowKey: 'id',
        search: false,
        pagination: false,
        options: false,
        scroll: { x: 480 },
        columnsState: {
          persistenceKey: columnsStateStorageKey,
          persistenceType: 'localStorage',
          defaultValue: {
            name: { order: 0 },
            status: { order: 1 },
            age: { order: 2 },
          },
        },
      },
    })
    await flushPromises()

    const table = wrapper.findComponent(Table)
    const columns = table.props('columns') as Array<{ fixed?: string; title?: string }>
    expect(columns.map((column) => column.title)).toEqual(['Status', 'Name'])
    expect(columns.map((column) => column.fixed)).toEqual(['left', 'right'])
    expect(table.props('scroll')).toEqual({ x: 480 })
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).not.toContain('Age')
  })

  it('selects density from a Popover without changing size when the menu is opened', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [{ id: 1, name: 'Ada' }],
        rowKey: 'id',
        search: false,
        pagination: false,
        options: {
          density: true,
          fullScreen: false,
          reload: false,
          setting: false,
        },
      },
    })
    await flushPromises()

    expect(wrapper.findComponent(Table).props('size')).toBe('middle')
    await buttonByText('密度').trigger('click')
    await vi.waitFor(() => expect(wrapper!.find('[role="menu"]').exists()).toBe(true))
    expect(wrapper.findComponent(Table).props('size')).toBe('middle')
    expect(buttonByText('中等').attributes('aria-checked')).toBe('true')
    expect(wrapper.findAll('[role="menuitemradio"]').map((item) => item.text())).toEqual([
      '宽松',
      '中等',
      '紧凑',
    ])
    await buttonByText('紧凑').trigger('click')
    expect(wrapper.findComponent(Table).props('size')).toBe('small')
    expect(buttonByText('密度').attributes('aria-expanded')).toBe('false')

    await buttonByText('密度').trigger('click')
    await buttonByText('宽松').trigger('click')
    expect(wrapper.findComponent(Table).props('size')).toBe('large')

    await buttonByText('密度').trigger('click')
    await buttonByText('中等').trigger('click')
    expect(wrapper.findComponent(Table).props('size')).toBe('middle')
    expect(buttonByText('密度').exists()).toBe(true)
  })

  it('anchors column settings in a Popover and persists visibility, sorting and reset', async () => {
    const onChange = vi.fn()
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          { title: 'Name', dataIndex: 'name' },
          { title: 'Status', dataIndex: 'status' },
          { title: 'Actions', key: 'actions', valueType: 'option' },
          { title: 'Hidden', dataIndex: 'hidden', hideInTable: true },
        ],
        dataSource: [{ id: 1, name: 'Ada', status: 'active' }],
        search: false,
        pagination: false,
        columnsState: {
          persistenceKey: columnsStateStorageKey,
          defaultValue: { name: { fixed: 'left' } },
          onChange,
        },
      },
    })
    await flushPromises()
    const tableTop = wrapper.get('table').element.getBoundingClientRect().top
    expect(wrapper.find('[data-pro-table-column-settings]').exists()).toBe(false)
    await buttonByText('列设置').trigger('click')
    await vi.waitFor(() =>
      expect(wrapper!.find('[data-pro-table-column-settings]').exists()).toBe(true),
    )
    const panel = wrapper.get('[data-pro-table-column-settings]')
    expect(panel.element.closest('.ant-popover')).not.toBeNull()
    expect(panel.text()).toContain('列展示')
    expect(panel.text()).not.toContain('Hidden')
    expect(panel.findAll('[data-pro-table-column-settings-item]')).toHaveLength(3)
    expect(wrapper.get('table').element.getBoundingClientRect().top).toBe(tableTop)

    await panel.get('[data-column-key="actions"] input').setValue(false)
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).not.toContain('Actions')
    expect(panel.find('.ant-checkbox-indeterminate').exists()).toBe(true)
    expect(onChange).toHaveBeenLastCalledWith({ name: { fixed: 'left' }, actions: { show: false } })

    await panel
      .get('[data-column-key="status"] [data-pro-table-column-drag-handle]')
      .trigger('dragstart')
    await panel.get('[data-column-key="name"]').trigger('drop')
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).toEqual(['Status', 'Name'])
    expect(JSON.parse(window.localStorage.getItem(columnsStateStorageKey)!)).toEqual({
      name: { fixed: 'left', order: 1 },
      status: { order: 0 },
      actions: { show: false, order: 2 },
    })

    await panel.get('[data-pro-table-column-settings-header] input').setValue(true)
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).toEqual([
      'Status',
      'Name',
      'Actions',
    ])
    await panel.get('[data-pro-table-column-settings-header] input').setValue(false)
    expect(onChange).toHaveBeenLastCalledWith({
      name: { fixed: 'left', order: 1, show: false },
      status: { order: 0, show: false },
      actions: { order: 2, show: false },
    })
    await panel.get('[data-pro-table-column-settings-header] input').setValue(true)
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).toEqual([
      'Status',
      'Name',
      'Actions',
    ])

    await buttonByText('重置').trigger('click')
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).toEqual([
      'Name',
      'Status',
      'Actions',
    ])
    expect(JSON.parse(window.localStorage.getItem(columnsStateStorageKey)!)).toEqual({
      name: { fixed: 'left' },
    })

    await panel.trigger('keydown', { key: 'Escape' })
    expect(buttonByText('列设置').attributes('aria-expanded')).toBe('false')
  })

  it('keeps sorting within column groups and handles columns without explicit keys', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          {
            title: 'Group',
            key: 'group',
            columns: [
              { title: 'Name', dataIndex: 'name' },
              { title: 'Actions', valueType: 'option' },
            ],
          },
          { title: 'Status', dataIndex: 'status' },
          {
            title: 'Hidden group',
            hideInTable: true,
            columns: [{ title: 'Hidden child', dataIndex: 'hidden' }],
          },
        ],
        dataSource: [{ id: 1, name: 'Ada', status: 'active' }],
        search: false,
        pagination: false,
      },
    })
    await buttonByText('列设置').trigger('click')
    await vi.waitFor(() =>
      expect(wrapper!.find('[data-pro-table-column-settings]').exists()).toBe(true),
    )
    const panel = wrapper.get('[data-pro-table-column-settings]')
    expect(panel.text()).not.toContain('Hidden child')
    const keys = () =>
      panel.findAll('[data-column-key]').map((item) => item.attributes('data-column-key'))
    expect(keys()).toEqual(['name', 'group.column-1', 'status'])

    const handle = panel.get(
      '[data-column-key="group.column-1"] [data-pro-table-column-drag-handle]',
    )
    await handle.trigger('dragstart')
    await panel.get('[data-column-key="status"]').trigger('drop')
    expect(keys()).toEqual(['name', 'group.column-1', 'status'])
    await handle.trigger('keydown', { key: 'ArrowUp' })
    expect(keys()).toEqual(['group.column-1', 'name', 'status'])
    expect(
      wrapper
        .findAll('thead tr')
        .at(-1)!
        .findAll('th')
        .map((cell) => cell.text()),
    ).toEqual(['Actions', 'Name'])

    await panel.get('[data-column-key="group.column-1"] input').setValue(false)
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).not.toContain('Actions')
    await buttonByText('重置').trigger('click')
    expect(keys()).toEqual(['name', 'group.column-1', 'status'])
    expect(wrapper.findAll('thead th').map((cell) => cell.text())).toContain('Actions')

    await buttonByText('密度').trigger('click')
    expect(buttonByText('列设置').attributes('aria-expanded')).toBe('false')
    expect(buttonByText('密度').attributes('aria-expanded')).toBe('true')
  })

  it('syncs the rendered table size when the controlled size prop changes', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [{ id: 1, name: 'Ada' }],
        rowKey: 'id',
        search: false,
        pagination: false,
        options: false,
        size: 'large',
      },
    })
    await flushPromises()

    expect(wrapper.findComponent(Table).props('size')).toBe('large')
    await wrapper.setProps({ size: 'small' })
    await nextTick()
    expect(wrapper.findComponent(Table).props('size')).toBe('small')

    await wrapper.setProps({ size: undefined })
    await nextTick()
    expect(wrapper.findComponent(Table).props('size')).toBe('middle')
  })

  it('renders toolbar, header and cell customization slots together', async () => {
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [{ id: 1, name: 'Ada' }],
        rowKey: 'id',
        search: false,
        pagination: false,
        options: false,
      },
      slots: {
        'toolbar-title': () => h('strong', { 'data-testid': 'toolbar-title' }, 'Capability table'),
        'toolbar-actions': () => h('button', { 'data-testid': 'toolbar-action' }, 'Export'),
        'header-name': () => h('span', { 'data-testid': 'name-header' }, 'Custom name'),
        'cell-name': ({ value }: { value: unknown }) =>
          h('span', { 'data-testid': 'name-cell' }, `Member: ${String(value)}`),
      },
    })
    await flushPromises()

    expect(wrapper.get('[data-testid="toolbar-title"]').text()).toBe('Capability table')
    expect(wrapper.get('[data-testid="toolbar-action"]').text()).toBe('Export')
    expect(wrapper.get('[data-testid="name-header"]').text()).toBe('Custom name')
    expect(wrapper.get('[data-testid="name-cell"]').text()).toBe('Member: Ada')
  })

  it('copies the final renderText value for copyable columns', async () => {
    const writeText = vi.fn(async (_value: string) => undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [
          {
            title: 'Name',
            dataIndex: 'name',
            copyable: true,
            renderText: (value: unknown) => `Display: ${String(value)}`,
          },
        ],
        dataSource: [{ id: 1, name: 'Ada' }],
        rowKey: 'id',
        search: false,
        pagination: false,
        options: false,
      },
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Display: Ada')
    await wrapper.get('.ant-typography-copy').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledOnce()
    expect(writeText).toHaveBeenCalledWith('Display: Ada')
  })

  it('revalidates on window focus and removes the listener after unmount', async () => {
    const request = vi.fn(async (): Promise<RequestResult> => ({ data: [], total: 0 }))
    wrapper = mount(ProTable, {
      attachTo: document.body,
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        request,
        manualRequest: true,
        revalidateOnFocus: true,
        rowKey: 'id',
        search: false,
        pagination: false,
        options: false,
      },
    })
    await flushPromises()

    expect(request).not.toHaveBeenCalled()
    window.dispatchEvent(new Event('focus'))
    await flushPromises()
    expect(request).toHaveBeenCalledOnce()

    wrapper.unmount()
    wrapper = undefined
    window.dispatchEvent(new Event('focus'))
    await flushPromises()
    expect(request).toHaveBeenCalledOnce()
  })
})
