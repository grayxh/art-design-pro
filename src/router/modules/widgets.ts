import { AppRouteRecord } from '@/types/router'

export const widgetsRoutes: AppRouteRecord = {
  path: '/widgets',
  name: 'Widgets',
  component: '/index/index',
  meta: {
    title: '组件中心',
    icon: 'ri:apps-2-add-line'
  },
  children: [
    {
      path: 'icon',
      name: 'Icon',
      component: '/widgets/icon',
      meta: {
        title: '图标',
        icon: 'ri:palette-line',
        keepAlive: true
      }
    },
    {
      path: 'image-crop',
      name: 'ImageCrop',
      component: '/widgets/image-crop',
      meta: {
        title: '图像裁剪',
        icon: 'ri:screenshot-line',
        keepAlive: true
      }
    },
    {
      path: 'excel',
      name: 'Excel',
      component: '/widgets/excel',
      meta: {
        title: 'Excel 导入导出',
        icon: 'ri:download-2-line',
        keepAlive: true
      }
    },
    {
      path: 'video',
      name: 'Video',
      component: '/widgets/video',
      meta: {
        title: '视频播放器',
        icon: 'ri:vidicon-line',
        keepAlive: true
      }
    },
    {
      path: 'count-to',
      name: 'CountTo',
      component: '/widgets/count-to',
      meta: {
        title: '数字滚动',
        icon: 'ri:anthropic-line',
        keepAlive: false
      }
    },
    {
      path: 'wang-editor',
      name: 'WangEditor',
      component: '/widgets/wang-editor',
      meta: {
        title: '富文本编辑器',
        icon: 'ri:t-box-line',
        keepAlive: true
      }
    },
    {
      path: 'watermark',
      name: 'Watermark',
      component: '/widgets/watermark',
      meta: {
        title: '水印',
        icon: 'ri:water-flash-line',
        keepAlive: true
      }
    },
    {
      path: 'context-menu',
      name: 'ContextMenu',
      component: '/widgets/context-menu',
      meta: {
        title: '右键菜单',
        icon: 'ri:menu-2-line',
        keepAlive: true
      }
    },
    {
      path: 'qrcode',
      name: 'Qrcode',
      component: '/widgets/qrcode',
      meta: {
        title: '二维码',
        icon: 'ri:qr-code-line',
        keepAlive: true
      }
    },
    {
      path: 'drag',
      name: 'Drag',
      component: '/widgets/drag',
      meta: {
        title: '拖拽',
        icon: 'ri:drag-move-fill',
        keepAlive: true
      }
    },
    {
      path: 'text-scroll',
      name: 'TextScroll',
      component: '/widgets/text-scroll',
      meta: {
        title: '文字滚动',
        icon: 'ri:input-method-line',
        keepAlive: true
      }
    },
    {
      path: 'fireworks',
      name: 'Fireworks',
      component: '/widgets/fireworks',
      meta: {
        title: '礼花',
        icon: 'ri:magic-line',
        keepAlive: true,
        showTextBadge: '热门'
      }
    },
    {
      path: '/outside/iframe/elementui',
      name: 'ElementUI',
      component: '',
      meta: {
        title: '组件总览',
        icon: 'ri:apps-2-line',
        keepAlive: false,
        link: 'https://element-plus.org/zh-CN/component/overview.html',
        isIframe: true
      }
    }
  ]
}
