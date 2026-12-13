import * as authService from '../features/auth/services/authService.js';
//meaning sa asterisk ky import tanan nga exported from authService.js then i assign sa object na authServiec
//custom hooks
//ang useCurrentUser kay custom hook nga mag return sa current user details gikan sa authService
//ang useCurrentUser kay mag return sa user object, fullName, firstName, ug details nga gikan sa current user
export default function useCurrentUser() {
  const user = authService.getCurrentUser?.() ?? null;
  
  const fullName = user?.fullName || user?.name || 'Student';
  const firstName = fullName.split(' ')[0];

  const programYear =
    user?.program && user?.year ? `${user.program} - ${user.year}` : user?.program;
  const details = [user?.studentNumber || user?.studentId, programYear] //backend sa StudentNumber = StudentId, programyear(student controller)
    .filter(Boolean)
    .join(' ');
    //ang details kay mag combine sa studentNumber/studentId ug programYear, ug i filter ang mga falsy values, ug i join sa space

  return { user, fullName, firstName, details }; //user details padong ni sa Profile page, gikan sa UserProfile sa backend
  //tags:Hooks,State
  //ma rerender ni sa Profile page, connected ra sa backend sa UserProfile, kung naay changes sa backend, ma update ni sa frontend. 
}