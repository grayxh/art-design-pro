import { AppRouteRecord } from '@/types/router'

export const subpackageRoutes: AppRouteRecord = {
  path: '/subpackage',
  name: 'Subpackage',
  component: '/index/index',
  meta: {
    title: '分包管理',
    icon: 'ri:box-3-line',
    keepAlive: false
  },
  children: [
    {
      path: 'list',
      name: 'SubpackageList',
      component: '/subpackage/index',
      meta: {
        title: '分包列表',
        icon: 'ri:list-check-3',
        keepAlive: true
      }
    },
    {
      path: 'company',
      name: 'SubpackageCompany',
      component: '/subpackage/company',
      meta: {
        title: '企业管理',
        icon: 'ri:building-2-line',
        keepAlive: true
      }
    },
    {
      path: 'personnel',
      name: 'SubpackagePersonnel',
      component: '/subpackage/personnel',
      meta: {
        title: '人员管理',
        icon: 'ri:group-line',
        keepAlive: true
      }
    },
    {
      path: 'settings',
      name: 'SubpackageSettings',
      component: '',
      meta: {
        title: '系统设置',
        icon: 'ri:settings-3-line',
        keepAlive: true
      },
      children: [
        {
          path: 'dict',
          name: 'SubpackageDict',
          component: '/subpackage/settings/dict',
          meta: {
            title: '字典管理',
            icon: 'ri:book-2-line',
            keepAlive: true
          }
        },
        {
          path: 'file',
          name: 'SubpackageFile',
          component: '/subpackage/settings/file',
          meta: {
            title: '文件管理',
            icon: 'ri:file-list-3-line',
            keepAlive: true
          }
        },
        {
          path: 'generator',
          name: 'SubpackageCodeGenerator',
          component: '/subpackage/settings/generator',
          meta: {
            title: '代码生成',
            icon: 'ri:code-box-line',
            keepAlive: true
          }
        }
      ]
    }
  ]
}
