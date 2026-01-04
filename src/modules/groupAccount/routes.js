import apiConfig from '@constants/apiConfig';
import AccountGroupListPage from '.';
import AccountGroupSavePage from './AccountGroupSavePage';
import AccountGroupPermissionListPage from './user';
import AccountGroupPermissionSavePage from './user/AccountGroupPermissionSavePage';

export default {
    accountGroupListPage: {
        path: '/account-group',
        title: 'Account Group List Page',
        auth: true,
        component: AccountGroupListPage,
        permission: [apiConfig.accountGroup.getList.permissionCode],
    },
    accountGroupSavePage: {
        path: '/account-group/:id',
        title: 'Account Group Save Page',
        auth: true,
        component: AccountGroupSavePage,
        permission: [apiConfig.accountGroup.update.permissionCode, apiConfig.accountGroup.create.permissionCode],
    },
    accountGroupPermissionListPage: {
        path: '/account-group/account-group-permission',
        title: 'Account Group Permission List Page',
        auth: true,
        component: AccountGroupPermissionListPage,
        permission: [apiConfig.accountGroupPermission.getList.permissionCode],
    },
    accountGroupPermissionSavePage: {
        path: '/account-group/account-group-permission/:id',
        title: 'Account Group Permission Save Page',
        auth: true,
        component: AccountGroupPermissionSavePage,
        permission: [apiConfig.accountGroupPermission.update.permissionCode, apiConfig.accountGroupPermission.create.permissionCode],
    },
};
