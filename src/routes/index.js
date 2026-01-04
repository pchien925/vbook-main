import PageNotFound from '@components/common/page/PageNotFound';
import PageNotAllowed from '@components/common/page/PageNotAllowed';
import LoginPage from '@modules/login/index';
import Dashboard from '@modules/entry';
import ProfilePage from '@modules/profile/index';
import adminsRoutes from '@modules/user/routes';
import newsRoutes from '@modules/news/routes';
import nationRoutes from '@modules/nation/routes';
import settingRoutes from '@modules/settings/routes';
import GroupPermissionListPage from '@modules/groupPermission';
import PermissionSavePage from '@modules/groupPermission/PermissionSavePage';
import subjectRoutes from '@modules/subject/routes';
import MediaNote from '@modules/media/index';
import MediaNoteStudent from '@modules/media/student';
import groupAccountRoutes from '@modules/groupAccount/routes';
import accountBookRoutes from '@modules/subject/routes';
import categoryRoutes from '@modules/category/routes';
import readerRoutes from '@modules/reader/routes';
import publisherRoutes from '@modules/publisher/routes';
import userRoutes from '@modules/user/routes';
import apiConfig from '@constants/apiConfig';
/*
	auth
		+ null: access login and not login
		+ true: access login only
		+ false: access not login only
*/
const routes = {
    pageNotAllowed: {
        path: '/not-allowed',
        component: PageNotAllowed,
        auth: null,
        title: 'Page not allowed',
    },
    homePage: {
        path: '/',
        component: Dashboard,
        auth: true,
        title: 'Home',
    },
    settingPage: {
        path: '/setting',
        component: Dashboard,
        auth: true,
        title: 'Setting',
    },
    loginPage: {
        path: '/login',
        component: LoginPage,
        auth: false,
        title: 'Login page',
    },
    profilePage: {
        path: '/profile',
        component: ProfilePage,
        auth: true,
        title: 'Profile page',
    },
    groupPermissionPage: {
        path: '/group-permission',
        component: GroupPermissionListPage,
        auth: true,
        title: 'Profile page',
        permission: [apiConfig.groupPermission.getList.permissionCode],
    },
    groupPermissionSavePage: {
        path: '/group-permission/:id',
        component: PermissionSavePage,
        auth: true,
        title: 'Profile page',
        permission: [apiConfig.groupPermission.update.permissionCode, apiConfig.groupPermission.create.permissionCode],
    },
    mediaNotePage: {
        path: '/subject/lecture/:subjectId/:subjectName/:lectureId/media-note',
        component: MediaNote,
        auth: true,
        title: 'Media note',
    },
    mediaNotePageStudent: {
        path: '/subject/lecture/:subjectId/:subjectName/:lectureId/media-note-student',
        component: MediaNoteStudent,
        auth: true,
        title: 'Media note student',
    },
    ...subjectRoutes,
    ...adminsRoutes,
    ...newsRoutes,
    ...nationRoutes,
    ...settingRoutes,
    ...groupAccountRoutes,
    ...accountBookRoutes,
    ...userRoutes,
    ...publisherRoutes,
    ...readerRoutes,
    ...categoryRoutes,
    // keep this at last
    notFound: {
        component: PageNotFound,
        auth: null,
        title: 'Page not found',
        path: '*',
    },
};

export default routes;
