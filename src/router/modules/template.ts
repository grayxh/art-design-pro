import { AppRouteRecord } from '@/types/router'

export const templateRoutes: AppRouteRecord = {
  path: '/template',
  name: 'Template',
  component: '/index/index',
  meta: {
    title: '模板中心',
    icon: 'ri:apps-2-line'
  },
  children: [
    {
      path: 'cards',
      name: 'Cards',
      component: '/template/cards',
      meta: {
        title: '卡片',
        icon: 'ri:wallet-line',
        keepAlive: false
      }
    },
    {
      path: 'banners',
      name: 'Banners',
      component: '/template/banners',
      meta: {
        title: '横幅',
        icon: 'ri:rectangle-line',
        keepAlive: false
      }
    },
    {
      path: 'charts',
      name: 'Charts',
      component: '/template/charts',
      meta: {
        title: '图表',
        icon: 'ri:bar-chart-box-line',
        keepAlive: false
      }
    },
    {
      path: 'map',
      name: 'Map',
      component: '/template/map',
      meta: {
        title: '地图',
        icon: 'ri:map-pin-line',
        keepAlive: true
      }
    },
    {
      path: 'chat',
      name: 'Chat',
      component: '/template/chat',
      meta: {
        title: '聊天',
        icon: 'ri:message-3-line',
        keepAlive: true
      }
    },
    {
      path: 'calendar',
      name: 'Calendar',
      component: '/template/calendar',
      meta: {
        title: '日历',
        icon: 'ri:calendar-2-line',
        keepAlive: true
      }
    },
    {
      path: 'pricing',
      name: 'Pricing',
      component: '/template/pricing',
      meta: {
        title: '定价',
        icon: 'ri:money-cny-box-line',
        keepAlive: true,
        isFullPage: true
      }
    }
  ]
}
