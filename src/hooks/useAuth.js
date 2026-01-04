import { useSelector } from 'react-redux';

import accountSelectors from '@selectors/account';
import useFetchAction from './useFetchAction';
import { accountActions } from '@store/actions';
import useActionLoading from './useActionLoading';
import { getCacheAccessToken, removeCacheToken } from '@services/userService';
import { UserTypes } from '@constants';
import { useCallback } from 'react';

const useAuth = () => {
    const profile = useSelector(accountSelectors.selectProfile);
    const token = getCacheAccessToken();
    const isEnableLoginSSO = useSelector(accountSelectors.selectIsEnableLoginSSO);

    const immediateProfile = !!token && !profile;

    useFetchAction(accountActions.getProfile, { immediate: immediateProfile }, {
        onError: (err) => {
            console.log('err', err?.response?.data);
            if (err?.response?.data?.result === false) {
                const errCode = err?.response?.data?.code;
                if (errCode === 'ERROR-ACCOUNT-0000') {
                    removeCacheToken();
                }
            }
        },
    });

    const immediateSSO = !!token && isEnableLoginSSO === null;
    useFetchAction(accountActions.getSSOConfig, { immediate: immediateSSO });

    const { loading: profileLoading  } = useActionLoading(accountActions.getProfile.type);
    const { loading: ssoLoading } = useActionLoading(accountActions.getSSOConfig.type); 

    const permissions = profile?.group?.permissions?.map((permission) => permission.action);
    // console.log('permission',permissions);

    const permissionCodes = (profile?.permissions || profile?.group?.permissions)?.map((permission) => {
        return typeof permission === 'object' ? permission.pcode : permission;
    });
    // const permissionCodes = profile?.permissions?.map((permission) => permission);
    // console.log('PC',permissionCodes);

    const kind = profile?.kind;
    const isAdmin = useCallback(() => {
        if (kind === UserTypes.ADMIN) return true;
        return false;
    }, [kind]);
    const isEmployee = useCallback(() => {
        if (kind === UserTypes.EMPLOYEE) return true;
        return false;
    }, [kind]);
    const isCustomer = useCallback(() => {
        if (kind === UserTypes.CUSTOMER) return true;
        return false;
    }, [kind]);

    return {
        isAdmin,
        isEmployee,
        isCustomer,
        isAuthenticated: !!profile,
        profile,
        kind,
        permissions,
        permissionCodes,
        token,
        loading: immediateProfile || profileLoading || immediateSSO || ssoLoading,
        isEnableLoginSSO,
    };
};

export default useAuth;
