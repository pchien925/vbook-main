import React from 'react';
import { UsergroupAddOutlined, SettingOutlined, ControlOutlined, CloudServerOutlined } from '@ant-design/icons';
import routes from '@routes';
import { FormattedMessage } from 'react-intl';
import apiConfig from './apiConfig';
import { generatePath } from 'react-router-dom';
import { IconSchool } from '@tabler/icons-react';

export const navMenuConfig = [
    // {
    //     label: <FormattedMessage defaultMessage="Server Provider management" />,
    //     key: 'server-provider-management',
    //     icon: <CloudServerOutlined />,
    //     children: [
    //         {
    //             label: <FormattedMessage defaultMessage="Server Provider" />,
    //             key: 'server-provider',
    //             path: routes.serverProviderListPage.path,
    //             permission: [apiConfig.serverProvider.getList.baseURL],
    //         },
    //     ],
    // },
    {
        label: <FormattedMessage defaultMessage="Quản lý người dùng" />,
        key: 'user-management',
        icon: <UsergroupAddOutlined />,
        children: [
            {
                label: <FormattedMessage defaultMessage="Quản lý admin" />,
                key: 'user',
                path: routes.userListPage.path,
                permission: [apiConfig.account.getList.permissionCode],
            },
            {
                label: <FormattedMessage defaultMessage="Quản lý độc giả" />,
                key: 'reader',
                path: routes.readerListPage.path,
                permission: [apiConfig.reader.getList.permissionCode],
            },
            {
                label: <FormattedMessage defaultMessage="Quản lý nhà xuất bản" />,
                key: 'publisher',
                path: routes.publisherListPage.path,
                permission: [apiConfig.publisher.getList.permissionCode],
            },
            {
                label: <FormattedMessage defaultMessage="Nhóm tài khoản" />,
                key: 'account-group',
                path: routes.accountGroupListPage.path,
                permission: [apiConfig.accountGroup.getList.permissionCode],
            },
            // {
            //     label: <FormattedMessage defaultMessage="Role" />,
            //     key: 'role',
            //     path: routes.groupPermissionPage.path,
            //     permission: [apiConfig.groupPermission.getGroupList.permissionCode],
            // },
        ],
    },
    {
        label: <FormattedMessage defaultMessage="Quản lý Khóa học" />,
        key: 'quan-ly-mon-hoc',
        icon: <IconSchool size={16} />,
        children: [
            {
                label: <FormattedMessage defaultMessage="Khóa học" />,
                key: 'mon-hoc',
                path: routes.subjectListPage.path,
                permission: apiConfig.subject.getList.permissionCode,
            },
            {
                label: <FormattedMessage defaultMessage="Khóa học chờ duyệt" />,
                key: 'mon-hoc-chua-duyet',
                path: routes.requiredSubjectListPage.path,
                permission: apiConfig.subject.getList.permissionCode,
            },
            {
                label: <FormattedMessage defaultMessage="Thư viện video" />,
                key: 'lecture-library',
                path: routes.lectureLibraryListPage.path,
                permission: apiConfig.lectureLibrary.getList.permissionCode,
            },
            {
                label: <FormattedMessage defaultMessage="Danh mục" />,
                key: 'danh-muc',
                path: routes.categoryListPage.path,
                permission: apiConfig.category.getList.permissionCode,
            },
        ],
    },
    {
        label: <FormattedMessage defaultMessage="Hệ thống" />,
        key: 'system-management',
        icon: <ControlOutlined />,
        children: [
            {
                label: <FormattedMessage defaultMessage="Quyền hạn" />,
                key: 'role',
                path: routes.groupPermissionPage.path,
                permission: [apiConfig.groupPermission.getGroupList.permissionCode],
                isEnableLoginSSO: true,
            },
            // {
            //     label: <FormattedMessage defaultMessage="Cài đặt" />,
            //     key: 'setting',
            //     path: routes.settingsPage.path,
            //     permission: [apiConfig.settings.getList.permissionCode],
            // },
        ],
    },
];
