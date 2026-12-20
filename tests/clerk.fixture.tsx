// Aliased only in the temporary browser test build. Never imported by src/.
const Pass = ({ children }) => children;
const Empty = () => null;
export {
  Pass as ClerkProvider,
  Pass as ClerkLoaded,
  Empty as ClerkFailed,
  Empty as ClerkLoading,
  Empty as SignIn,
  Empty as SignUp,
  Empty as UserButton,
};
const getToken = async () => "test.A.session";
export const useAuth = () => ({ isSignedIn: true, userId: "A", sessionId: "session", getToken });
