import { AppConstants, apiUrl } from '.';

const baseHeader = {
    'Content-Type': 'application/json',
};

const multipartFormHeader = {
    'Content-Type': 'multipart/form-data',
};

const apiConfig = {
    account: {
        checkLoginSso: {
            baseURL: `${apiUrl}sso/check-login-sso`,
            method: 'GET',
            headers: baseHeader,
        },
        loginBasic: {
            baseURL: `${apiUrl}api/token`,
            method: 'POST',
            headers: baseHeader,
        },
        loginSSO: {
            baseURL: `${apiUrl}sso/login`,
            method: 'POST',
            headers: baseHeader,
        },
        tokenSSO: {
            baseURL: `${apiUrl}sso/token`,
            method: 'POST',
            headers: baseHeader,
        },
        getProfile: {
            baseURL: `${apiUrl}v1/account/profile`,
            method: 'GET',
            headers: baseHeader,
        },
        updateProfile: {
            baseURL: `${apiUrl}v1/account/update-profile`,
            method: 'PUT',
            headers: baseHeader,
        },
        updateProfileAdmin: {
            baseURL: `${apiUrl}v1/account/update-profile-admin`,
            method: 'PUT',
            headers: baseHeader,
        },
        getById: {
            baseURL: `${apiUrl}v1/account/get/:id`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'ACC_V',
        },
        logout: {
            baseURL: `${apiUrl}v1/account/logout`,
            method: 'GET',
            headers: baseHeader,
        },
        getList: {
            baseURL: `${apiUrl}v1/account/list`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'ACC_L',
        },
        createAdmin: {
            baseURL: `${apiUrl}v1/account/create_admin`,
            method: `POST`,
            headers: baseHeader,
            permissionCode: 'ACC_C_AD',
        },
        updateAdmin: {
            baseURL: `${apiUrl}v1/account/update_admin`,
            method: `PUT`,
            headers: baseHeader,
            permissionCode: 'ACC_U_AD',
        },
        delete: {
            baseURL: `${apiUrl}v1/account/delete/:id`,
            method: `DELETE`,
            headers: baseHeader,
            permissionCode: 'ACC_D',
        },
        exportExcel: {
            baseURL: `${apiUrl}v1/account/export-to-excel-key`,
            method: `GET`,
            headers: baseHeader,
        },
        getMyKey: {
            baseURL: `${apiUrl}v1/account/my-key`,
            method: `GET`,
            headers: baseHeader,
        },
        clearKey: {
            baseURL: `${apiUrl}v1/account/clear-key`,
            method: `GET`,
            headers: baseHeader,
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/account/auto-complete`,
            method: `GET`,
            headers: baseHeader,
        },
        synchronize: {
            baseURL: `${apiUrl}v1/account/synchronize-admin`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'ACC_S',
        },
        changePassword: {
            baseURL: `${apiUrl}v1/account/change-password`,
            method: `PUT`,
            headers: baseHeader,
            // permissionCode: 'ACC_CP',
        },
    },
    user: {
        getList: {
            baseURL: `${apiUrl}v1/user/list`,
            method: `GET`,
            headers: baseHeader,
        },
        getById: {
            baseURL: `${apiUrl}v1/user/get/:id`,
            method: `GET`,
            headers: baseHeader,
        },
        create: {
            baseURL: `${apiUrl}v1/user/create`,
            method: `POST`,
            headers: baseHeader,
        },
        update: {
            baseURL: `${apiUrl}v1/user/update`,
            method: `PUT`,
            headers: baseHeader,
        },
        delete: {
            baseURL: `${apiUrl}v1/user/delete/:id`,
            method: `DELETE`,
            headers: baseHeader,
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/user/auto-complete`,
            method: `GET`,
            headers: baseHeader,
        },
    },
    accountGroup: {
        getList: {
            baseURL: `${apiUrl}v1/account-group/list`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'ACC_G_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/account-group/get/:id`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'ACC_G_V',
        },
        create: {
            baseURL: `${apiUrl}v1/account-group/create`,
            method: `POST`,
            headers: baseHeader,
            permissionCode: 'ACC_G_C',
        },
        update: {
            baseURL: `${apiUrl}v1/account-group/update`,
            method: `PUT`,
            headers: baseHeader,
            permissionCode: 'ACC_G_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/account-group/delete/:id`,
            method: `DELETE`,
            headers: baseHeader,
            permissionCode: 'ACC_G_D',
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/account-group/auto-complete`,
            method: `GET`,
            headers: baseHeader,
        },
    },
    accountGroupPermission: {
        getList: {
            baseURL: `${apiUrl}v1/account-group-permission/list`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'ACC_G_P_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/account-group-permission/get/:id`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'ACC_G_P_V',
        },
        create: {
            baseURL: `${apiUrl}v1/account-group-permission/create`,
            method: `POST`,
            headers: baseHeader,
            permissionCode: 'ACC_G_P_C',
        },
        update: {
            baseURL: `${apiUrl}v1/account-group-permission/update`,
            method: `PUT`,
            headers: baseHeader,
            permissionCode: 'ACC_G_P_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/account-group-permission/delete/:id`,
            method: `DELETE`,
            headers: baseHeader,
            permissionCode: 'ACC_G_P_D',
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/account-group-permission/auto-complete`,
            method: `GET`,
            headers: baseHeader,
        },
    },

    accountBook: {
        getList: {
            baseURL: `${apiUrl}v1/account-book/list`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'ACC_B_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/account-book/get/:id`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'ACC_B_V',
        },
        create: {
            baseURL: `${apiUrl}v1/account-book/create`,
            method: `POST`,
            headers: baseHeader,
            permissionCode: 'ACC_B_C',
        },
        delete: {
            baseURL: `${apiUrl}v1/account-book/delete/:id`,
            method: `DELETE`,
            headers: baseHeader,
            permissionCode: 'ACC_B_D',
        },
    },
    file: {
        download_video_resource: {
            path: `${AppConstants.mediaRootUrl}v1/file/download-video-resource`,
            method: 'GET',
            headers: multipartFormHeader,
        },
        upload_video: {
            path: `${AppConstants.mediaRootUrl}v1/file/upload-video`,
            method: 'POST',
            headers: multipartFormHeader,
            permissionCode: 'FILE_U_V',
        },
        upload: {
            path: `${AppConstants.mediaRootUrl}v1/file/upload`,
            method: 'POST',
            headers: multipartFormHeader,
            permissionCode: 'FILE_U',
        },
        image: {
            path: `${AppConstants.mediaRootUrl}admin/v1/image/upload`,
            method: 'POST',
            headers: multipartFormHeader,
        },
        video: {
            path: `${AppConstants.mediaRootUrl}admin/v1/video/upload`,
            method: 'POST',
            headers: multipartFormHeader,
        },
    },
    languages: {
        getList: {
            baseURL: `${apiUrl}admin/v1/languages`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    branchs: {
        getListCombobox: {
            baseURL: `${apiUrl}v1/branch/list_combobox`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    news: {
        getList: {
            baseURL: `${apiUrl}v1/news/list`,
            method: 'GET',
            headers: baseHeader,
        },
        getById: {
            baseURL: `${apiUrl}v1/news/get/:id`,
            method: 'GET',
            headers: baseHeader,
        },
        create: {
            baseURL: `${apiUrl}v1/news/create`,
            method: 'POST',
            headers: baseHeader,
        },
        update: {
            baseURL: `${apiUrl}v1/news/update`,
            method: 'PUT',
            headers: baseHeader,
        },
        delete: {
            baseURL: `${apiUrl}v1/news/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
        },
    },
    address: {
        getList: {
            baseURL: `${apiUrl}v1/address/list`,
            method: 'GET',
            headers: baseHeader,
        },
        getById: {
            baseURL: `${apiUrl}v1/address/get/:id`,
            method: 'GET',
            headers: baseHeader,
        },
        create: {
            baseURL: `${apiUrl}v1/address/create`,
            method: 'POST',
            headers: baseHeader,
        },
        update: {
            baseURL: `${apiUrl}v1/address/update`,
            method: 'PUT',
            headers: baseHeader,
        },
        delete: {
            baseURL: `${apiUrl}v1/address/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
        },
    },
    nation: {
        getList: {
            baseURL: `${apiUrl}v1/nation/list`,
            method: 'GET',
            headers: baseHeader,
        },
        getById: {
            baseURL: `${apiUrl}v1/nation/get/:id`,
            method: 'GET',
            headers: baseHeader,
        },
        create: {
            baseURL: `${apiUrl}v1/nation/create`,
            method: 'POST',
            headers: baseHeader,
        },
        update: {
            baseURL: `${apiUrl}v1/nation/update`,
            method: 'PUT',
            headers: baseHeader,
        },
        delete: {
            baseURL: `${apiUrl}v1/nation/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/nation/auto-complete`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    settings: {
        getSettingsList: {
            baseURL: `${apiUrl}v1/setting/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'SET_L',
        },
        getList: {
            baseURL: `${apiUrl}v1/setting/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'SET_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/setting/get/:id`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'SET_V',
        },
        create: {
            baseURL: `${apiUrl}v1/setting/create`,
            method: 'POST',
            headers: baseHeader,
            permissionCode: 'SET_C',
        },
        update: {
            baseURL: `${apiUrl}v1/setting/update`,
            method: 'PUT',
            headers: baseHeader,
            permissionCode: 'SET_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/setting/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/setting/auto-complete`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    notification: {
        getList: {
            baseURL: `${apiUrl}v1/notification/list`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        getById: {
            baseURL: `${apiUrl}v1/notification/get/:id`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        create: {
            baseURL: `${apiUrl}v1/notification/create`,
            method: 'POST',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        update: {
            baseURL: `${apiUrl}v1/notification/update`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        delete: {
            baseURL: `${apiUrl}v1/notification/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/notification/auto-complete`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        myNotification: {
            baseURL: `${apiUrl}v1/notification/my-notification`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        changeState: {
            baseURL: `${apiUrl}v1/notification/read`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        readAll: {
            baseURL: `${apiUrl}v1/notification/read-all`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        deleteAll: {
            baseURL: `${apiUrl}v1/notification/delete-all`,
            method: 'DELETE',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
    },
    groupPermission: {
        getGroupList: {
            baseURL: `${apiUrl}v1/group/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'GR_L',
        },
        getList: {
            baseURL: `${apiUrl}v1/group/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'GR_L',
        },
        getPemissionList: {
            baseURL: `${apiUrl}v1/permission/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'PER_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/group/get/:id`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'GR_V',
        },
        create: {
            baseURL: `${apiUrl}v1/group/create`,
            method: 'POST',
            headers: baseHeader,
            permissionCode: 'GR_C',
        },
        update: {
            baseURL: `${apiUrl}v1/group/update`,
            method: 'PUT',
            headers: baseHeader,
            permissionCode: 'GR_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/group/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            permissionCode: 'GR_D',
        },
        getGroupListCombobox: {
            baseURL: `${apiUrl}v1/group/list_combobox`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    subject: {
        getList: {
            baseURL: `${apiUrl}v1/subject/list`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'SUB_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/subject/get/:id`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'SUB_V',
        },
        create: {
            baseURL: `${apiUrl}v1/subject/create`,
            method: `POST`,
            headers: baseHeader,
            permissionCode: 'SUB_C',
        },
        update: {
            baseURL: `${apiUrl}v1/subject/update`,
            method: `PUT`,
            headers: baseHeader,
            permissionCode: 'SUB_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/subject/delete/:id`,
            method: `DELETE`,
            headers: baseHeader,
            permissionCode: 'SUB_D',
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/subject/auto-complete`,
            method: `GET`,
            headers: baseHeader,
        },
        mergeVideo: {
            baseURL: `${apiUrl}v1/subject/merge-video`,
            method: `POST`,
            headers: baseHeader,
            permissionCode: 'SUB_MV',
        },
        owner: {
            baseURL: `${apiUrl}v1/subject/owner`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'SUB_O',
        },
        changeStatus: {
            baseURL: `${apiUrl}v1/subject/change-status`,
            method: `PUT`,
            headers: baseHeader,
            permissionCode: 'SUB_C_S',
        },
        required: {
            baseURL: `${apiUrl}v1/subject/required`,
            method: `PUT`,
            headers: baseHeader,
            permissionCode: 'SUB_RE',
        },
        getListRequired: {
            baseURL: `${apiUrl}v1/subject/list-required`,
            method: `GET`,
            headers: baseHeader,
            permissionCode: 'SUB_L',
        },
    },
    subjectHistory: {
        getList: {
            baseURL: `${apiUrl}v1/subject-history/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'SUB_H_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/subject-history/get/:id`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'SUB_H_V',
        },
    },
    lecture: {
        autocomplete: {
            baseURL: `${apiUrl}v1/lecture/auto-complete`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        create: {
            baseURL: `${apiUrl}v1/lecture/create`,
            method: 'POST',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C',
        },
        delete: {
            baseURL: `${apiUrl}v1/lecture/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_D',
        },
        getBySubject: {
            baseURL: `${apiUrl}v1/lecture/get-by-subject/:subjectId`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_V_B_S',
        },
        getList: {
            baseURL: `${apiUrl}v1/lecture/list`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/lecture/get/:id`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_V',
        },
        update: {
            baseURL: `${apiUrl}v1/lecture/update`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_U',
        },
        updateSort: {
            baseURL: `${apiUrl}v1/lecture/update-sort`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_U_S',
        },
    },
    lectureLibrary: {
        create: {
            baseURL: `${apiUrl}v1/lecture-library/create`,
            method: 'POST',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_L_C',
        },
        delete: {
            baseURL: `${apiUrl}v1/lecture-library/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_L_D',
        },
        getBySubject: {
            baseURL: `${apiUrl}v1/lecture-library/get-by-subject/:subjectId`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_V_B_S',
        },
        getList: {
            baseURL: `${apiUrl}v1/lecture-library/list`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_L_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/lecture-library/get/:id`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_L_V',
        },
        update: {
            baseURL: `${apiUrl}v1/lecture-library/update`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_L_U',
        },
        updateSort: {
            baseURL: `${apiUrl}v1/lecture/update-sort`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_U_S',
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/lecture-library/auto-complete`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        autocompleteTag: {
            baseURL: `${apiUrl}v1/lecture-library/auto-complete-tag`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        changeStatus: {
            baseURL: `${apiUrl}v1/lecture-library/change-status`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_L_CS',
        },
    },
    lectureContent: {
        autocomplete: {
            baseURL: `${apiUrl}v1/lecture-content/auto-complete`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
        },
        create: {
            baseURL: `${apiUrl}v1/lecture-content/create`,
            method: 'POST',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C_C',
        },
        getByLecture: {
            baseURL: `${apiUrl}v1/lecture-content/get-by-lecture/:lectureId`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C_V_B_L',
        },
        delete: {
            baseURL: `${apiUrl}v1/lecture-content/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C_D',
        },
        getList: {
            baseURL: `${apiUrl}v1/lecture-content/list`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/lecture-content/get/:id`,
            method: 'GET',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C_V',
        },
        update: {
            baseURL: `${apiUrl}v1/lecture-content/update`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C_U',
        },
        updateSort: {
            baseURL: `${apiUrl}v1/lecture-content/update-sort`,
            method: 'PUT',
            headers: baseHeader,
            isRequiredTenantId: true,
            permissionCode: 'LEC_C_U_S',
        },
    },
    category: {
        getList: {
            baseURL: `${apiUrl}v1/category/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'CAT_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/category/get/:id`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'CAT_V',
        },
        create: {
            baseURL: `${apiUrl}v1/category/create`,
            method: 'POST',
            headers: baseHeader,
            permissionCode: 'CAT_C',
        },
        update: {
            baseURL: `${apiUrl}v1/category/update`,
            method: 'PUT',
            headers: baseHeader,
            permissionCode: 'CAT_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/category/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            permissionCode: 'CAT_D',
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/category/auto-complete`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    reader: {
        getList: {
            baseURL: `${apiUrl}v1/reader/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'REA_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/reader/get/:id`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'REA_V',
        },
        create: {
            baseURL: `${apiUrl}v1/reader/create`,
            method: 'POST',
            headers: baseHeader,
            permissionCode: 'REA_C',
        },
        update: {
            baseURL: `${apiUrl}v1/reader/update`,
            method: 'PUT',
            headers: baseHeader,
            permissionCode: 'REA_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/reader/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            permissionCode: 'REA_D',
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/reader/auto-complete`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    publisher: {
        getList: {
            baseURL: `${apiUrl}v1/publisher/list`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'PUB_L',
        },
        getById: {
            baseURL: `${apiUrl}v1/publisher/get/:id`,
            method: 'GET',
            headers: baseHeader,
            permissionCode: 'PUB_V',
        },
        create: {
            baseURL: `${apiUrl}v1/publisher/create`,
            method: 'POST',
            headers: baseHeader,
            permissionCode: 'PUB_C',
        },
        update: {
            baseURL: `${apiUrl}v1/publisher/update`,
            method: 'PUT',
            headers: baseHeader,
            permissionCode: 'PUB_U',
        },
        delete: {
            baseURL: `${apiUrl}v1/publisher/delete/:id`,
            method: 'DELETE',
            headers: baseHeader,
            permissionCode: 'PUB_D',
        },
        autocomplete: {
            baseURL: `${apiUrl}v1/publisher/auto-complete`,
            method: 'GET',
            headers: baseHeader,
        },
    },
    manual: {
        reset: {
            baseURL: `${apiUrl}v1/manual/reset`,
            method: 'POST',
            headers: baseHeader,
        },
    },

};

export default apiConfig;
