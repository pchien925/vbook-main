import apiConfig from '@constants/apiConfig';
import SubjectListPage from '.';
import SubjectSavePage from './SubjectSavePage';
import LectureListPage from './lecture/index';
import LectureSavePage from './lecture/lectureSavePage';
import AccountBookListPage from './user';
import AccountBookSavePage from './user/AccountBookSavePage';
import LectureLibrarySavePage from './lecture-library/lectureLibrarySavePage';
import LectureLibraryListPage from './lecture-library';
import MediaNote from './lecture-library/media';
import RequiredSubjectListPage from './RequiredSubjectListPage';
import SubjectHistoryListPage from './subjectHistory';
import { commonMessage } from '@locales/intl';

const path = {
    subjectListPage: '/subject',
    subjectSavePage: '/subject/:id',
    lectureListPage: '/subject/lecture/:subjectId',
    lectureSavePage: '/subject/lecture/:subjectId/:id',
    accountBookListPage: '/subject/account-book',
    accountBookSavePage: '/subject/account-book/:id',
    lectureLibraryListPage: '/lecture-library',
    lectureLibraryPage: '/lecture-library/:id',
    lectureLibraryMediaPage: '/lecture-library/media/:lectureLibraryId',
    subjectLectureLibraryMediaPage: '/subject/lecture/:subjectId/media/:lectureLibraryId',
    requiredSubjectLectureLibraryMediaPage: '/required-subject/lecture/:subjectId/media/:lectureLibraryId',
    requiredSubjectListPage: '/required-subject',
    requiredSubjectLectureListPage: '/required-subject/lecture/:subjectId',
    requiredSubjectSavePage: '/required-subject/lecture/:subjectId/:id',
    subjectHistoryListPage: '/subject/:id/history',
};

export default {
    subjectListPage: {
        path: path.subjectListPage,
        title: 'Subject List Page',
        auth: true,
        component: SubjectListPage,
        permission: [apiConfig.subject.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.subject,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [{ breadcrumbName: t.formatMessage(messages.subject) }];
            },
        },
    },
    subjectSavePage: {
        path: path.subjectSavePage,
        title: 'Subject Save Page',
        auth: true,
        component: SubjectSavePage,
        permission: [apiConfig.subject.update.permissionCode, apiConfig.subject.create.permissionCode],
        pageOptions: {
            objectName: commonMessage.subject,
            listPageUrl: path.subjectListPage,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subject), path: path.subjectListPage },
                    { breadcrumbName: title },
                ];
            },
        },
    },
    lectureListPage: {
        path: path.lectureListPage,
        title: 'lecture List Page',
        auth: true,
        component: LectureListPage,
        permission: [apiConfig.lecture.getBySubject.permissionCode],
        pageOptions: {
            objectName: commonMessage.lecture,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subject), path: path.subjectListPage },
                    { breadcrumbName: t.formatMessage(messages.lecture) },
                ];
            },
        },
    },

    requiredSubjectLectureListPage: {
        path: '/required-subject/lecture/:subjectId',
        title: 'lecture List Page',
        auth: true,
        component: LectureListPage,
        permission: [apiConfig.lecture.getBySubject.permissionCode],
        pageOptions: {
            objectName: commonMessage.lecture,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subjectRequired), path: path.requiredSubjectListPage },
                    { breadcrumbName: t.formatMessage(messages.lecture) },
                ];
            },
        },
    },

    lectureSavePage: {
        path: path.lectureSavePage,
        title: 'Lecture Save Page',
        auth: true,
        component: LectureSavePage,
        permission: [apiConfig.lecture.update.permissionCode, apiConfig.lecture.create.permissionCode],
        pageOptions: {
            objectName: commonMessage.lecture,
            listPageUrl: path.lectureListPage,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subject), path: path.subjectListPage },
                    { breadcrumbName: t.formatMessage(messages.lecture), path: path.lectureListPage.replace(':subjectId', options.subjectId)+`?subjectId=${options.subjectId}&subjectName=${options.subjectName}` },
                    { breadcrumbName: title },
                ];
            },
        },
    },

    requiredSubjectLectureSavePage: {
        path: path.requiredSubjectSavePage,
        title: 'Lecture Save Page',
        auth: true,
        component: LectureSavePage,
        permission: [apiConfig.lecture.update.permissionCode, apiConfig.lecture.create.permissionCode],
        pageOptions: {
            objectName: commonMessage.lecture,
            listPageUrl: path.requiredSubjectLectureListPage,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subjectRequired), path: path.requiredSubjectListPage },
                    { breadcrumbName: t.formatMessage(messages.lecture), path: path.requiredSubjectLectureListPage.replace(':subjectId', options.subjectId)+`?subjectId=${options.subjectId}&subjectName=${options.subjectName}` },
                    { breadcrumbName: title },
                ];
            },
        },
    },

    lectureLibraryListPage: {
        path: path.lectureLibraryListPage,
        title: 'Lecture Library List Page',
        auth: true,
        component: LectureLibraryListPage,
        permission: [apiConfig.lectureLibrary.getList.permissionCode],
    },

    lectureLibraryPage: {
        path: path.lectureLibraryPage,
        title: 'Lecture Library  Save Page',
        auth: true,
        component: LectureLibrarySavePage,
        permission: [apiConfig.lectureLibrary.update.permissionCode, apiConfig.lectureLibrary.create.permissionCode],
    },

    lectureLibraryMediaPage: {
        path: path.lectureLibraryMediaPage,
        title: 'Lecture Library Media Save Page',
        auth: true,
        component: MediaNote,
        permission: [apiConfig.lectureContent.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.media,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.lectureLibrary), path: path.lectureLibraryListPage },
                    { breadcrumbName: title },
                ];
            },
        },
    },
    subjectLectureLibraryMediaPage: {
        path: path.subjectLectureLibraryMediaPage,
        title: 'Subject Lecture Library Media Save Page',
        auth: true,
        component: MediaNote,
        permission: [apiConfig.lectureContent.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.media,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subject), path: path.subjectListPage },
                    { breadcrumbName: t.formatMessage(messages.lecture), path: path.lectureListPage.replace(':subjectId', options.subjectId)+`?subjectId=${options.subjectId}&subjectName=${options.subjectName}` },
                    { breadcrumbName: title },
                ];
            },
        },
    },
    requiredSubjectLectureLibraryMediaPage: {
        path: path.requiredSubjectLectureLibraryMediaPage,
        title: 'Required Subject Lecture Library Media Page',
        auth: true,
        component: MediaNote,
        permission: [apiConfig.lectureContent.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.media,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subjectRequired), path: path.requiredSubjectListPage },
                    { breadcrumbName: t.formatMessage(messages.lecture), path: path.lectureListPage.replace(':subjectId', options.subjectId)+`?subjectId=${options.subjectId}&subjectName=${options.subjectName}` },
                    { breadcrumbName: title },
                ];
            },
        },
    },
    accountBookListPage: {
        path: path.accountBookListPage,
        title: 'Account Book List Page',
        auth: true,
        component: AccountBookListPage,
        permission: [apiConfig.accountBook.getList.permissionCode],
    },
    accountBookSavePage: {
        path: path.accountBookSavePage,
        title: 'Account Book Save Page',
        auth: true,
        component: AccountBookSavePage,
        permission: [apiConfig.accountBook.create.permissionCode],
    },
    requiredSubjectListPage: {
        path: path.requiredSubjectListPage,
        title: 'Required Subject List Page',
        auth: true,
        component: RequiredSubjectListPage,
        permission: [apiConfig.subject.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.subjectRequired,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [{ breadcrumbName: t.formatMessage(messages.subjectRequired) }];
            },
        },
    },
    subjectHistoryListPage: {
        path: path.subjectHistoryListPage,
        title: 'Subject History List Page',
        auth: true,
        component: SubjectHistoryListPage,
        permission: [apiConfig.subjectHistory.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.subjectHistory,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.subject), path: path.subjectListPage },
                    { breadcrumbName: t.formatMessage(messages.subjectHistory) },
                ];
            },
        },
    },
};
