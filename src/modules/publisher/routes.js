import apiConfig from '@constants/apiConfig';
import PublisherListPage from '.';
import { commonMessage } from '@locales/intl';
import PublisherSavePage from './PublisherSavePage';
import PublisherSubjectListPage from './subject';
import PublisherShareSubjectListPage from './shareSubject';
import PublisherLectureLibraryListPage from './lecture-libraty';
import PublisherSubjectHistoryListPage from './subject/subjectHistory';

const paths = {
    publisherListPage: '/publisher',
    publisherSavePage: '/publisher/:id',
    subjectListPage: '/publisher/:id/subject',
    publisherShareSubjectListPage: '/publisher/:id/share-subject',
    publisherLectureLibraryPage: '/publisher/:id/lecture-library',
    publisherSubjectHistoryPage: '/publisher/:publisherId/subject/:subjectId/history',
};
export default {
    publisherListPage: {
        path: paths.publisherListPage,
        auth: true,
        component: PublisherListPage,
        permission: [apiConfig.publisher.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.publisher,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [{ breadcrumbName: t.formatMessage(messages.publisher) }];
            },
        },
    },
    publisherSavePage: {
        path: paths.publisherSavePage,
        component: PublisherSavePage,
        separateCheck: true,
        auth: true,
        permission: [apiConfig.publisher.create.permissionCode, apiConfig.publisher.update.permissionCode],
        pageOptions: {
            objectName: commonMessage.publisher,
            listPageUrl: paths.publisherListPage,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.publisher), path: paths.publisherListPage },
                    { breadcrumbName: title },
                ];
            },
        },
    },
    publisherSubjectListPage: {
        path: paths.subjectListPage,
        auth: true,
        component: PublisherSubjectListPage,
        permission: [apiConfig.subject.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.subject,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { 
                        breadcrumbName: t.formatMessage(messages.publisher),
                        path: paths.publisherListPage,
                    },
                    {
                        breadcrumbName: t.formatMessage(messages.subject),
                    },
                ];
            },
        },
    },
    publisherShareSubjectListPage: {
        path: paths.publisherShareSubjectListPage,
        auth: true,
        component: PublisherShareSubjectListPage,
        permission: [apiConfig.subject.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.subject,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { 
                        breadcrumbName: t.formatMessage(messages.publisher),
                        path: paths.publisherListPage,
                    },
                    {
                        breadcrumbName: t.formatMessage(messages.subject),
                    },
                ];
            },
        },
    },
    publisherLectureLibraryPage: {
        path: paths.publisherLectureLibraryPage,
        auth: true,
        component: PublisherLectureLibraryListPage,
        permission: [apiConfig.lectureLibrary.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.lectureLibrary,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    {
                        breadcrumbName: t.formatMessage(messages.publisher),
                        path: paths.publisherListPage,
                    },
                    {
                        breadcrumbName: t.formatMessage(messages.lectureLibrary),
                    },
                ];
            },
        },
    },
    publisherSubjectHistoryPage: {
        path: paths.publisherSubjectHistoryPage,
        auth: true,
        component: PublisherSubjectHistoryListPage,
        permission: [apiConfig.subjectHistory.getList.permissionCode],
        pageOptions: {
            objectName: commonMessage.subjectHistory,
            renderBreadcrumbs: (messages, t, title, options = {}) => {
                return [
                    { breadcrumbName: t.formatMessage(messages.publisher), path: paths.publisherListPage },
                    { breadcrumbName: t.formatMessage(messages.subject), path: paths.subjectListPage.replace(':id', options.publisherId) + `?authorId=${options.publisherId}` },
                    { breadcrumbName: t.formatMessage(messages.subjectHistory) },
                ];
            },
        },
    },
};