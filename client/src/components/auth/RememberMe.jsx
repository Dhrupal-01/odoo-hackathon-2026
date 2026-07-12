export default function RememberMe({ checked, onChange }) {
  return (
    <div className="flex items-center">
      <input
        id="remember-me"
        name="remember-me"
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4.5 w-4.5 rounded-sm border-slate-300 text-purple-600 focus:ring-purple-500 cursor-pointer accent-purple-600"
      />
      <label 
        htmlFor="remember-me" 
        className="ml-2 block text-sm font-medium text-slate-600 cursor-pointer select-none"
      >
        Remember Me
      </label>
    </div>
  );
}
