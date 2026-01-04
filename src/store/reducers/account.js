import { createFailureActionType, createReducer } from '@store/utils';
import { accountActions } from '@store/actions';

const {
    logout,
    getProfileSuccess,
    getProfile,
    setIsEnableLoginSSO,
    getSSOConfigSuccess,
} = accountActions;

const initialState = {
    profile: null,
    isEnableLoginSSO: null,
};

const accountReducer = createReducer(
    {
        reducerName: 'account',
        initialState,
        // storage: true,
        storage: false,
    },
    {
        [getProfileSuccess.type]: (state, { payload }) => {
            state.profile = payload?.data || null;
        },
        [createFailureActionType(getProfile.type)]: (state, { payload }) => {
            console.log({ payload });
        },
        [logout.type]: (state) => {
            state.profile = null;
            state.isEnableLoginSSO = null;
        },
        [getSSOConfigSuccess.type]: (state, { payload }) => {
            state.isEnableLoginSSO = payload?.data?.isEnableLoginSSO;
        },
    },
);

export default accountReducer;
